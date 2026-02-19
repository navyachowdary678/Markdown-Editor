/* =======================================================
   DOM References
======================================================= */
const md = document.getElementById("markdown");
const preview = document.getElementById("preview");
const themeToggle = document.getElementById("theme-toggle");
const modal = document.getElementById("modal");
const confirmClear = document.getElementById("confirm-clear");
const cancelClear = document.getElementById("cancel-clear");
const fullscreenToggle = document.getElementById("fullscreen-toggle");

/* Undo / Redo */
let undoStack = [];
let redoStack = [];

/* Push Undo State */
function pushUndo() {
    undoStack.push(md.value);
    if (undoStack.length > 200) undoStack.shift();
}

/* =======================================================
   Markdown Parsing (simple regex)
======================================================= */
function parseMarkdown(text) {
    text = text.replace(/&/g, "&amp;").replace(/</g, "&lt;");

    const rules = [
        { regex: /###### (.*)/g, replace: "<h6>$1</h6>" },
        { regex: /##### (.*)/g, replace: "<h5>$1</h5>" },
        { regex: /#### (.*)/g, replace: "<h4>$1</h4>" },
        { regex: /### (.*)/g, replace: "<h3>$1</h3>" },
        { regex: /## (.*)/g, replace: "<h2>$1</h2>" },
        { regex: /# (.*)/g, replace: "<h1>$1</h1>" },
        { regex: /\*\*(.*?)\*\*/g, replace: "<b>$1</b>" },
        { regex: /\*(.*?)\*/g, replace: "<i>$1</i>" },
        { regex: /`([^`]+)`/g, replace: "<code>$1</code>" },
        { regex: /```([\s\S]*?)```/g, replace: "<pre><code>$1</code></pre>" },
        { regex: /^> (.*)/gm, replace: "<blockquote>$1</blockquote>" },
        { regex: /!\[(.*?)\]\((.*?)\)/g, replace: "<img src='$2' alt='$1'>" },
        { regex: /\[(.*?)\]\((.*?)\)/g, replace: "<a href='$2'>$1</a>" },
        { regex: /^\- (.*)/gm, replace: "<ul><li>$1</li></ul>" },
        { regex: /^[0-9]+\. (.*)/gm, replace: "<ol><li>$1</li></ol>" },
        { regex: /^---$/gm, replace: "<hr>" }
    ];

    rules.forEach(r => text = text.replace(r.regex, r.replace));
    return text;
}

/* =======================================================
   Update Preview
======================================================= */
function updatePreview() {
    preview.classList.add("fade");
    preview.classList.remove("show");

    setTimeout(() => {
        preview.innerHTML = parseMarkdown(md.value);
        preview.classList.add("show");
    }, 100);
}

/* =======================================================
   Save to LocalStorage
======================================================= */
function save() {
    localStorage.setItem("markdown-content", md.value);
}

window.onload = () => {
    md.value = localStorage.getItem("markdown-content") || "";
    updatePreview();

    if (localStorage.getItem("theme") === "dark")
        document.body.classList.add("dark");
};

/* =======================================================
   Auto Save + Word Counter
======================================================= */
md.addEventListener("input", () => {
    pushUndo();
    save();
    updatePreview();

    document.getElementById("word-count").textContent =
        md.value.trim().split(/\s+/).filter(Boolean).length + " words";

    document.getElementById("char-count").textContent =
        md.value.length + " chars";
});

/* =======================================================
   Toolbar Buttons
======================================================= */
document.querySelectorAll(".toolbar button[data-action]").forEach(btn => {
    btn.addEventListener("click", () => {
        insertMarkdown(btn.dataset.action);
    });
});

function insertMarkdown(action) {
    const start = md.selectionStart;
    const end = md.selectionEnd;
    const selected = md.value.substring(start, end);

    const map = {
        bold: `**${selected || "bold"}**`,
        italic: `*${selected || "italic"}*`,
        h1: `# ${selected || "Heading"}`,
        h2: `## ${selected || "Heading"}`,
        ul: `- ${selected || "item"}`,
        ol: `1. ${selected || "item"}`,
        quote: `> ${selected || "quote"}`,
        code: `\`${selected || "code"}\``,
        blockcode: `\`\`\`\n${selected || "code"}\n\`\`\``,
        link: `[${selected || "text"}](https://)`,
        image: `![${selected || "alt"}](https://)`,
        hr: `---`
    };

    md.setRangeText(map[action], start, end, "end");
    md.dispatchEvent(new Event("input"));
}

/* =======================================================
   Copy & Export
======================================================= */
document.getElementById("copy-md").onclick = () =>
    navigator.clipboard.writeText(md.value);

document.getElementById("copy-html").onclick = () =>
    navigator.clipboard.writeText(preview.innerHTML);

function exportFile(name, content) {
    const blob = new Blob([content]);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
}

document.getElementById("export-md").onclick = () =>
    exportFile("document.md", md.value);
document.getElementById("export-html").onclick = () =>
    exportFile("document.html", preview.innerHTML);

/* =======================================================
   Clear Modal
======================================================= */
document.getElementById("clear-editor").onclick = () =>
    modal.classList.remove("hidden");

cancelClear.onclick = () => modal.classList.add("hidden");

confirmClear.onclick = () => {
    md.value = "";
    updatePreview();
    modal.classList.add("hidden");
    save();
};

/* =======================================================
   Keyboard Shortcuts
======================================================= */
document.addEventListener("keydown", e => {
    if (e.ctrlKey && e.key === "b") {
        e.preventDefault();
        insertMarkdown("bold");
    }
    if (e.ctrlKey && e.key === "i") {
        e.preventDefault();
        insertMarkdown("italic");
    }
    if (e.ctrlKey && e.key === "s") {
        e.preventDefault();
        save();
    }
});

/* =======================================================
   Theme Switch
======================================================= */
themeToggle.onclick = () => {
    document.body.classList.toggle("dark");
    localStorage.setItem("theme",
        document.body.classList.contains("dark") ? "dark" : "light"
    );
};

/* =======================================================
   Fullscreen
======================================================= */
fullscreenToggle.onclick = () => {
    if (!document.fullscreenElement)
        document.documentElement.requestFullscreen();
    else
        document.exitFullscreen();
};
