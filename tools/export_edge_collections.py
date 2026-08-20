"""
Edge 集锦本地数据库导出工具
读取 Edge 的 collectionsSQLite 数据库，导出为 JSON 文件供云集锦扩展导入。
Edge 运行时也可正常导出（通过复制数据库文件到临时目录避免锁冲突）。
输出文件保存到本脚本同目录下: edge_collections_export.json
"""
import sqlite3
import json
import os
import sys
import shutil
import tempfile


def get_db_path():
    """获取 Edge collectionsSQLite 数据库路径"""
    db_path = os.path.join(
        os.environ.get('LOCALAPPDATA', ''),
        'Microsoft', 'Edge', 'User Data', 'Default',
        'Collections', 'collectionsSQLite'
    )
    if os.path.exists(db_path):
        return db_path

    # 尝试其他 Profile
    edge_dir = os.path.join(
        os.environ.get('LOCALAPPDATA', ''),
        'Microsoft', 'Edge', 'User Data'
    )
    if os.path.exists(edge_dir):
        for profile in os.listdir(edge_dir):
            candidate = os.path.join(edge_dir, profile, 'Collections', 'collectionsSQLite')
            if os.path.exists(candidate):
                return candidate

    return None


def copy_db_to_temp(db_path):
    """复制数据库文件到临时目录，避免 Edge 运行时的锁冲突。
    SQLite WAL 模式下需要同时复制 -wal 和 -shm 文件以获取完整数据。"""
    src_dir = os.path.dirname(db_path)
    db_name = os.path.basename(db_path)

    tmp_dir = tempfile.mkdtemp(prefix='edge_collections_')

    # 复制主数据库文件
    shutil.copy2(db_path, os.path.join(tmp_dir, db_name))

    # 复制 WAL 和 SHM 文件（WAL 模式下包含未写入主文件的事务数据）
    for suffix in ['-wal', '-shm']:
        src = os.path.join(src_dir, db_name + suffix)
        if os.path.exists(src):
            shutil.copy2(src, os.path.join(tmp_dir, db_name + suffix))

    return os.path.join(tmp_dir, db_name), tmp_dir


def decode_blob(blob_data):
    """解码 SQLite BLOB 字段为字符串"""
    if blob_data is None:
        return None
    if isinstance(blob_data, bytes):
        try:
            return blob_data.decode('utf-8')
        except UnicodeDecodeError:
            return None
    return str(blob_data)


def parse_blob_json(blob_data):
    """尝试将 BLOB 解析为 JSON"""
    text = decode_blob(blob_data)
    if not text:
        return None
    try:
        return json.loads(text)
    except (json.JSONDecodeError, ValueError):
        return None


def export_collections(db_path):
    """读取 SQLite 数据库并导出集锦数据"""
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row

    # 读取所有集锦（排除标记为删除的）
    collections = conn.execute(
        "SELECT id, title, position, date_created, date_modified "
        "FROM collections "
        "WHERE (is_marked_for_deletion IS NULL OR is_marked_for_deletion = 0) "
        "ORDER BY position"
    ).fetchall()

    result = []
    total_items = 0

    for coll in collections:
        # 读取该集锦下的所有条目
        items = conn.execute(
            "SELECT i.id, i.title, i.type, i.favicon_url, i.source, "
            "i.date_created, i.date_modified, i.text_content "
            "FROM items i "
            "JOIN collections_items_relationship r ON i.id = r.item_id "
            "WHERE r.parent_id = ? "
            "AND (i.is_marked_for_deletion IS NULL OR i.is_marked_for_deletion = 0) "
            "ORDER BY r.position",
            (coll['id'],)
        ).fetchall()

        item_list = []
        for item in items:
            # source BLOB 中存储了 JSON，包含 url 和 websiteName
            source = parse_blob_json(item['source'])
            url = ''
            website_name = ''
            if source and isinstance(source, dict):
                url = source.get('url', '')
                website_name = source.get('websiteName', '')

            item_list.append({
                'title': item['title'] or '',
                'url': url,
                'type': item['type'] or 'website',
                'favicon': item['favicon_url'] or '',
                'note': decode_blob(item['text_content']) or '',
                'thumbnail': '',
                'website_name': website_name
            })

        if item_list:
            result.append({
                'name': coll['title'],
                'items': item_list
            })
            total_items += len(item_list)

    conn.close()
    return result, total_items


def main():
    db_path = get_db_path()

    if not db_path:
        print("错误: 未找到 Edge 集锦数据库文件")
        print("请确认 Edge 浏览器已安装且存在集锦数据")
        sys.exit(1)

    print(f"数据库路径: {db_path}")

    if not os.path.exists(db_path):
        print("错误: 数据库文件不存在")
        sys.exit(1)

    tmp_dir = None
    try:
        # 复制数据库到临时目录，避免 Edge 锁冲突
        db_copy, tmp_dir = copy_db_to_temp(db_path)
        print(f"已复制数据库到临时目录（Edge 运行时也支持）")

        collections, total = export_collections(db_copy)

    except sqlite3.OperationalError as e:
        if 'locked' in str(e).lower():
            print("错误: 数据库被锁定（复制文件仍失败），请关闭 Edge 后重试")
            sys.exit(1)
        raise
    finally:
        # 清理临时目录
        if tmp_dir and os.path.exists(tmp_dir):
            shutil.rmtree(tmp_dir, ignore_errors=True)

    # 输出到脚本同目录
    output_dir = os.path.dirname(os.path.abspath(__file__))
    output_path = os.path.join(output_dir, 'edge_collections_export.json')

    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(collections, f, ensure_ascii=False, indent=2)

    print(f"导出完成!")
    print(f"  集锦数量: {len(collections)}")
    print(f"  条目总数: {total}")
    print(f"  输出文件: {output_path}")


if __name__ == '__main__':
    main()
