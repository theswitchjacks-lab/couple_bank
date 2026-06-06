// -----------------------------
// 全履歴を保持する変数
// -----------------------------
let allRecords = [];


// -----------------------------
// 初期ロード
// -----------------------------
document.addEventListener("DOMContentLoaded", () => {
    loadRecords();
    document.getElementById("add-btn").addEventListener("click", addRecord);
});


// -----------------------------
// 履歴読み込み
// -----------------------------
function loadRecords() {
    fetch("/api/records")
        .then(res => res.json())
        .then(records => {
            allRecords = records;   // ← 全件保存
            renderRecords(records);
            updateBalance(records);
        });
}


// -----------------------------
// 履歴表示
// -----------------------------
function renderRecords(records) {
    const list = document.getElementById("records-list");
    list.innerHTML = "";

    records.forEach((r, index) => {
        const li = document.createElement("li");
        li.className = r.type === "saving" ? "saving" : "spending";

        li.innerHTML = `
            <div class="record-main">
                <span>${r.date}</span>
                <strong>${r.title}</strong>
                <span>TAKERU: ${r.takeru}円</span>
                <span>MIYUU: ${r.miyuu}円</span>
                <span>共同: ${r.shared}円</span>
                <p class="memo">${r.memo}</p>
            </div>

            <div class="record-actions">
                <button onclick="editRecord(${index})">編集</button>
                <button onclick="deleteRecord(${index})">削除</button>
            </div>
        `;

        list.appendChild(li);
    });
}


// -----------------------------
// 残高計算
// -----------------------------
function updateBalance(records) {
    let takeru = 0;
    let miyuu = 0;

    records.forEach(r => {
        const sign = r.type === "saving" ? 1 : -1;

        takeru += sign * r.takeru;
        miyuu += sign * r.miyuu;

        // 共同は半分ずつ
        takeru += sign * (r.shared / 2);
        miyuu += sign * (r.shared / 2);
    });

    const total = takeru + miyuu;

    document.getElementById("takeru-balance").textContent = `${takeru}円`;
    document.getElementById("miyuu-balance").textContent = `${miyuu}円`;
    document.getElementById("total-balance").textContent = `${total}円`;
}


// -----------------------------
// 新規追加
// -----------------------------
function addRecord() {
    const data = {
        type: document.getElementById("type").value,
        date: document.getElementById("date").value,
        title: document.getElementById("title").value,
        takeru: document.getElementById("takeru").value,
        miyuu: document.getElementById("miyuu").value,
        shared: document.getElementById("shared").value,
        memo: document.getElementById("memo").value
    };

    fetch("/api/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    }).then(() => loadRecords());
}


// -----------------------------
// 削除
// -----------------------------
function deleteRecord(index) {
    fetch("/api/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ index })
    }).then(() => loadRecords());
}


// -----------------------------
// 編集
// -----------------------------
function editRecord(index) {
    const newTitle = prompt("新しいタイトルを入力してください");
    if (newTitle === null) return;

    fetch("/api/records")
        .then(res => res.json())
        .then(records => {
            const r = records[index];
            r.title = newTitle;

            fetch("/api/save", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ index, record: r })
            }).then(() => loadRecords());
        });
}


// -----------------------------
// 🔍 タイトル・月で絞り込み
// -----------------------------
function applyFilter() {
    const title = document.getElementById("search-title").value.trim();
    const month = document.getElementById("search-month").value; // "2026-03" など

    let filtered = allRecords;

    // タイトル検索
    if (title !== "") {
        filtered = filtered.filter(r => r.title.includes(title));
    }

    // 月検索
    if (month !== "") {
        filtered = filtered.filter(r => r.date.startsWith(month));
    }

    renderRecords(filtered);
    updateBalance(filtered);
}


// -----------------------------
// 🔄 リセット
// -----------------------------
function resetFilter() {
    document.getElementById("search-title").value = "";
    document.getElementById("search-month").value = "";
    renderRecords(allRecords);
    updateBalance(allRecords);
}