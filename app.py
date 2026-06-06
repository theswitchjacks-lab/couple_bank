from flask import Flask, render_template, request, jsonify
import json
import os
from datetime import datetime

app = Flask(__name__)

DATA_FILE = "records.json"


# -----------------------------
# JSON 読み込み
# -----------------------------
def load_records():
    if not os.path.exists(DATA_FILE):
        return []
    with open(DATA_FILE, "r", encoding="utf-8") as f:
        return json.load(f)


# -----------------------------
# JSON 保存
# -----------------------------
def save_records(records):
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(records, f, ensure_ascii=False, indent=2)


# -----------------------------
# メイン画面
# -----------------------------
@app.route("/")
def index():
    return render_template("index.html")


# -----------------------------
# 月ごとの集計ページ
# -----------------------------
@app.route("/stats")
def stats():
    records = load_records()
    return render_template("stats.html", records=records)


# -----------------------------
# 履歴取得（AJAX）
# -----------------------------
@app.route("/api/records")
def api_get_records():
    return jsonify(load_records())


# -----------------------------
# 新規追加（AJAX）
# -----------------------------
@app.route("/api/add", methods=["POST"])
def api_add_record():
    data = request.json
    records = load_records()

    record = {
        "type": data.get("type", "saving"),
        "date": data.get("date", datetime.now().strftime("%Y-%m-%d")),
        "title": data.get("title", ""),
        "takeru": int(data.get("takeru", 0)),
        "miyuu": int(data.get("miyuu", 0)),
        "shared": int(data.get("shared", 0)),
        "memo": data.get("memo", "")
    }

    records.insert(0, record)
    save_records(records)

    return jsonify({"status": "ok"})


# -----------------------------
# 削除（AJAX）
# -----------------------------
@app.route("/api/delete", methods=["POST"])
def api_delete_record():
    index = request.json.get("index")
    records = load_records()

    if 0 <= index < len(records):
        records.pop(index)
        save_records(records)
        return jsonify({"status": "ok"})
    else:
        return jsonify({"status": "error"})


# -----------------------------
# 編集保存（AJAX）
# -----------------------------
@app.route("/api/save", methods=["POST"])
def api_save_record():
    data = request.json
    index = data.get("index")
    record = data.get("record")

    records = load_records()

    if 0 <= index < len(records):
        records[index] = {
            "type": record.get("type"),
            "date": record.get("date"),
            "title": record.get("title"),
            "takeru": int(record.get("takeru", 0)),
            "miyuu": int(record.get("miyuu", 0)),
            "shared": int(record.get("shared", 0)),
            "memo": record.get("memo", "")
        }

        save_records(records)
        return jsonify({"status": "ok"})
    else:
        return jsonify({"status": "error"})


# -----------------------------
# Flask 起動
# -----------------------------
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
