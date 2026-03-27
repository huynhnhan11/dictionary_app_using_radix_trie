class RadixTrieNode {
  constructor() {
    this.children = {};
    this.meaning = null;
  }
}

class RadixTrie {
  constructor() {
    this.root = new RadixTrieNode();
  }

  commonPrefixLength(a, b) {
    let i = 0;
    while (i < a.length && i < b.length && a[i] === b[i]) {
      i++;
    }
    return i;
  }

  insert(word, meaning) {
    addTrace(`Bắt đầu thêm từ '${word}' với nghĩa '${meaning}'`);
    this._insert(this.root, word, meaning, "ROOT");
  }

  _insert(node, word, meaning, path) {
    if (word === "") {
      addTrace(`Đã đến nút kết thúc tại ${path}, gán nghĩa = '${meaning}'`);
      node.meaning = meaning;
      return;
    }

    const labels = Object.keys(node.children);

    for (const label of labels) {
      const child = node.children[label];
      const commonLen = this.commonPrefixLength(word, label);

      addTrace(
        `Tại ${path}, xét cạnh '${label}' với phần còn lại '${word}', tiền tố chung = ${commonLen}`
      );

      if (commonLen === 0) continue;

      if (commonLen === label.length) {
        addTrace(`Cạnh '${label}' là tiền tố của '${word}', đi tiếp xuống nhánh này`);
        this._insert(child, word.slice(commonLen), meaning, path + " -> " + label);
        return;
      }

      if (commonLen === word.length) {
        addTrace(`Từ '${word}' là tiền tố của cạnh '${label}', tiến hành tách nhánh`);

        const newNode = new RadixTrieNode();
        newNode.meaning = meaning;

        const remainingEdge = label.slice(commonLen);
        newNode.children[remainingEdge] = child;

        delete node.children[label];
        node.children[word] = newNode;

        addTrace(`Tạo nút mới với cạnh '${word}', phần còn lại của cạnh cũ là '${remainingEdge}'`);
        return;
      }

      const commonPrefix = word.slice(0, commonLen);
      const oldSuffix = label.slice(commonLen);
      const newSuffix = word.slice(commonLen);

      addTrace(`Phát hiện trùng một phần, tách cạnh '${label}' thành:`);
      addTrace(`- Tiền tố chung: '${commonPrefix}'`);
      addTrace(`- Nhánh cũ còn lại: '${oldSuffix}'`);
      addTrace(`- Nhánh mới còn lại: '${newSuffix}'`);

      const splitNode = new RadixTrieNode();
      splitNode.children[oldSuffix] = child;

      const newWordNode = new RadixTrieNode();
      newWordNode.meaning = meaning;
      splitNode.children[newSuffix] = newWordNode;

      delete node.children[label];
      node.children[commonPrefix] = splitNode;
      return;
    }

    const newNode = new RadixTrieNode();
    newNode.meaning = meaning;
    node.children[word] = newNode;
    addTrace(`Không có cạnh phù hợp tại ${path}, tạo cạnh mới '${word}'`);
  }

  search(word) {
    addTrace(`Bắt đầu tìm từ '${word}'`);
    return this._search(this.root, word, "ROOT", word);
  }

  _search(node, word, path, originalWord) {
    if (word === "") {
      if (node.meaning !== null) {
        addTrace(`Đã tìm thấy từ '${originalWord}' tại ${path}, nghĩa = '${node.meaning}'`);
      } else {
        addTrace(`Đã đi hết ký tự nhưng nút tại ${path} không phải điểm kết thúc của từ`);
      }
      return node.meaning;
    }

    for (const [label, child] of Object.entries(node.children)) {
      addTrace(`Tại ${path}, xét cạnh '${label}' với phần còn lại '${word}'`);

      if (word.startsWith(label)) {
        addTrace(`Khớp cạnh '${label}', đi tiếp với phần còn lại '${word.slice(label.length)}'`);
        return this._search(child, word.slice(label.length), path + " -> " + label, originalWord);
      }
    }

    addTrace(`Không có cạnh nào phù hợp tại ${path} cho '${word}', kết luận không tìm thấy`);
    return null;
  }

  delete(word) {
    addTrace(`Bắt đầu xóa từ '${word}'`);
    return this._delete(this.root, word, "ROOT", word);
  }

  _delete(node, word, path, originalWord) {
    if (word === "") {
      if (node.meaning === null) {
        addTrace(`Tại ${path}, từ '${originalWord}' không tồn tại để xóa`);
        return false;
      }
      node.meaning = null;
      addTrace(`Đã xóa nghĩa tại nút kết thúc của từ '${originalWord}'`);
      return true;
    }

    const labels = Object.keys(node.children);

    for (const label of labels) {
      const child = node.children[label];
      addTrace(`Tại ${path}, xét cạnh '${label}' với phần còn lại '${word}'`);

      if (word.startsWith(label)) {
        addTrace(`Khớp cạnh '${label}', đi tiếp để xóa phần còn lại '${word.slice(label.length)}'`);
        const deleted = this._delete(child, word.slice(label.length), path + " -> " + label, originalWord);
        if (!deleted) return false;

        if (child.meaning === null && Object.keys(child.children).length === 0) {
          delete node.children[label];
          addTrace(`Nút con sau khi xóa bị rỗng, xóa luôn cạnh '${label}'`);
        } else if (child.meaning === null && Object.keys(child.children).length === 1) {
          const [subEdge, subChild] = Object.entries(child.children)[0];
          delete node.children[label];
          node.children[label + subEdge] = subChild;
          addTrace(`Gộp cạnh '${label}' với '${subEdge}' thành '${label + subEdge}'`);
        }

        return true;
      }
    }

    addTrace(`Không tìm thấy đường đi để xóa '${originalWord}' tại ${path}`);
    return false;
  }

  collectWords() {
    const result = [];
    this._collect(this.root, "", result);
    return result.sort((a, b) => a.word.localeCompare(b.word));
  }

  _collect(node, prefix, result) {
    if (node.meaning !== null) {
      result.push({ word: prefix, meaning: node.meaning });
    }

    for (const [label, child] of Object.entries(node.children)) {
      this._collect(child, prefix + label, result);
    }
  }

  getTreeText() {
    if (this.root.meaning === null && Object.keys(this.root.children).length === 0) {
      return "(Radix-Trie rỗng)";
    }

    const lines = ["ROOT"];
    this._buildTreeText(this.root, "", lines, 0);
    return lines.join("\n");
  }

  _buildTreeText(node, prefix, lines, level) {
    const children = Object.entries(node.children).sort((a, b) => a[0].localeCompare(b[0]));

    children.forEach(([label, child]) => {
      const fullWord = prefix + label;
      const indent = "    ".repeat(level + 1);
      const marker = child.meaning !== null ? ` (${child.meaning})` : "";
      lines.push(`${indent}├── '${label}' -> [${fullWord}]${marker}`);
      this._buildTreeText(child, fullWord, lines, level + 1);
    });
  }
}

const trie = new RadixTrie();
const historyLog = [];
let traceLogs = [];

function getInputs() {
  const word = document.getElementById("wordInput").value.trim().toLowerCase();
  const meaning = document.getElementById("meaningInput").value.trim();
  return { word, meaning };
}

function setResult(message) {
  document.getElementById("resultBox").innerHTML = message;
}

function addHistory(action) {
  const time = new Date().toLocaleTimeString("vi-VN");
  historyLog.unshift(`${time} - ${action}`);
  renderHistory();
}

function renderHistory() {
  const container = document.getElementById("historyContainer");

  if (historyLog.length === 0) {
    container.innerHTML = '<div class="empty">Chưa có thao tác nào.</div>';
    return;
  }

  const items = historyLog.map(item => `<li>${escapeHtml(item)}</li>`).join("");
  container.innerHTML = `<ol class="history-list">${items}</ol>`;
}

function resetTrace() {
  traceLogs = [];
}

function addTrace(message) {
  traceLogs.push(message);
}

function renderTrace() {
  const traceBox = document.getElementById("traceOutput");

  if (traceLogs.length === 0) {
    traceBox.textContent = "Chưa có thao tác nào.";
    return;
  }

  traceBox.textContent = traceLogs.join("\n");
}

function renderTable() {
  const data = trie.collectWords();
  document.getElementById("wordCount").textContent = `Tổng số từ: ${data.length}`;
  const container = document.getElementById("tableContainer");

  if (data.length === 0) {
    container.innerHTML = '<div class="empty">Từ điển hiện chưa có dữ liệu.</div>';
    return;
  }

  const rows = data.map(item => `
    <tr onclick='fillInputs(${JSON.stringify(item.word)}, ${JSON.stringify(item.meaning)})' style="cursor:pointer">
      <td>${escapeHtml(item.word)}</td>
      <td>${escapeHtml(item.meaning)}</td>
    </tr>
  `).join("");

  container.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Từ tiếng Anh</th>
          <th>Nghĩa tiếng Việt</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function renderTree() {
  document.getElementById("treeOutput").textContent = trie.getTreeText();
}

function refreshUI() {
  renderTable();
  renderTree();
}

function addWord() {
  resetTrace();
  const { word, meaning } = getInputs();

  if (!word || !meaning) {
    addTrace("Dữ liệu nhập chưa đầy đủ.");
    setResult("Vui lòng nhập đầy đủ <b>từ tiếng Anh</b> và <b>nghĩa tiếng Việt</b>.");
    renderTrace();
    return;
  }

  const existed = trie.search(word) !== null;
  resetTrace();

  trie.insert(word, meaning);
  refreshUI();

  if (existed) {
    setResult(`Đã cập nhật từ <b>${escapeHtml(word)}</b> với nghĩa mới: <b>${escapeHtml(meaning)}</b>.`);
    addHistory(`Cập nhật từ '${word}'`);
  } else {
    setResult(`Đã thêm từ <b>${escapeHtml(word)}</b> với nghĩa <b>${escapeHtml(meaning)}</b>.`);
    addHistory(`Thêm từ '${word}'`);
  }

  renderTrace();
}

function deleteWord() {
  resetTrace();
  const { word } = getInputs();

  if (!word) {
    addTrace("Chưa nhập từ cần xóa.");
    setResult("Vui lòng nhập từ cần xóa.");
    renderTrace();
    return;
  }

  const deleted = trie.delete(word);
  refreshUI();

  if (deleted) {
    setResult(`Đã xóa từ <b>${escapeHtml(word)}</b> khỏi từ điển.`);
    addHistory(`Xóa từ '${word}'`);
  } else {
    setResult(`Không tìm thấy từ <b>${escapeHtml(word)}</b> để xóa.`);
    addHistory(`Thử xóa từ không tồn tại '${word}'`);
  }

  renderTrace();
}

function searchWord() {
  resetTrace();
  const { word } = getInputs();

  if (!word) {
    addTrace("Chưa nhập từ cần tìm.");
    setResult("Vui lòng nhập từ cần tìm.");
    renderTrace();
    return;
  }

  const meaning = trie.search(word);
  refreshUI();

  if (meaning !== null) {
    setResult(`Nghĩa của từ <b>${escapeHtml(word)}</b> là: <b>${escapeHtml(meaning)}</b>.`);
    addHistory(`Tìm thấy từ '${word}'`);
  } else {
    setResult(`Không tìm thấy từ <b>${escapeHtml(word)}</b> trong từ điển.`);
    addHistory(`Tìm không thấy từ '${word}'`);
  }

  renderTrace();
}

function clearInputs() {
  document.getElementById("wordInput").value = "";
  document.getElementById("meaningInput").value = "";
  setResult("Đã làm mới ô nhập liệu.");
  addHistory("Làm mới ô nhập liệu");
  resetTrace();
  addTrace("Đã làm mới ô nhập liệu, chưa thực hiện thao tác trên Radix-Trie.");
  renderTrace();
}

function fillInputs(word, meaning) {
  document.getElementById("wordInput").value = word;
  document.getElementById("meaningInput").value = meaning;
  setResult(`Đã chọn từ <b>${escapeHtml(word)}</b> từ bảng danh sách.`);
}

function loadSampleData() {
  resetTrace();

  const sampleData = {
    car: "xe hơi",
    card: "thẻ",
    care: "quan tâm",
    cat: "con mèo",
    dog: "con chó",
    door: "cánh cửa",
    app: "ứng dụng",
    apple: "quả táo"
  };

  addTrace("Bắt đầu nạp dữ liệu mẫu.");
  Object.entries(sampleData).forEach(([word, meaning]) => {
    trie.insert(word, meaning);
  });

  refreshUI();
  setResult("Đã thêm dữ liệu mẫu để kiểm thử chương trình.");
  addHistory("Nạp dữ liệu mẫu");
  renderTrace();
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

refreshUI();
renderHistory();
renderTrace();