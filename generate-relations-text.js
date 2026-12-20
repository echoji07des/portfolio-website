const fs = require("fs");
const vm = require("vm");

function loadObject(file, key) {
    const context = { window: {} };
    vm.runInNewContext(fs.readFileSync(file, "utf8"), context);
    return context.window[key];
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

const characters = loadObject("characters-data.js", "CHARACTERS");
const relations = loadObject("relations-data.js", "RELATIONS");
const people = new Map(characters.map(person => [person.id, person]));

function displayName(id, language) {
    const person = people.get(id);
    if (!person) return id;
    const name = relations.names && relations.names[id]
        ? relations.names[id][language]
        : person.name[language];
    return name.split(" \\\\ ")[0];
}

const pairs = relations.links
    .filter(link => people.has(link[0]) && people.has(link[1]))
    .map(link => {
        const types = Array.isArray(link[2]) ? link[2] : [link[2], link[2]];
        return {
            from: link[0],
            to: link[1],
            names: {
                en: displayName(link[0], "en") + " & " + displayName(link[1], "en"),
                uk: displayName(link[0], "uk") + " & " + displayName(link[1], "uk")
            },
            types: types.map(type => ({
                id: type,
                en: relations.types[type].en,
                uk: relations.types[type].uk,
                color: relations.types[type].color
            })),
            comment: { uk: link[3], en: link[4] }
        };
    });

fs.writeFileSync("relations.json", JSON.stringify({
    language: ["uk", "en"],
    count: pairs.length,
    pairs
}, null, 2), "utf8");

const items = pairs.map((pair, index) => {
    const typeEn = pair.types.map(type => type.en).join(" / ");
    const typeUk = pair.types.map(type => type.uk).join(" / ");
    return `        <li id="pair-${index + 1}">
            <h2>${escapeHtml(pair.names.en)} / ${escapeHtml(pair.names.uk)}</h2>
            <p><strong>Relationship / Взаємини:</strong> ${escapeHtml(typeEn)} / ${escapeHtml(typeUk)}</p>
            <p lang="uk"><strong>UA:</strong> ${escapeHtml(pair.comment.uk)}</p>
            <p lang="en"><strong>EN:</strong> ${escapeHtml(pair.comment.en)}</p>
        </li>`;
}).join("\n");

fs.writeFileSync("relations-text.html", `<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Character relationship pairs - echoji07</title>
    <style>
        :root { color-scheme: light; --ink:#201A24; --paper:#FFFDFC; --line:#D8D2DE; }
        body { max-width: 960px; margin: 0 auto; padding: 48px 24px 96px; background:var(--paper); color:var(--ink); font:18px/1.55 Georgia, "Times New Roman", serif; }
        h1 { margin:0 0 8px; font-size:42px; line-height:1.1; }
        .count { margin:0 0 32px; }
        ol { display:grid; gap:24px; padding-left:28px; }
        li { padding:0 0 24px; border-bottom:1px solid var(--line); }
        h2 { font-size:23px; line-height:1.25; }
        p { margin:8px 0; }
        .json-link { display:inline-block; margin-bottom:32px; }
    </style>
</head>
<body>
    <main>
        <h1>Character relationship pairs</h1>
        <p class="count">Пари взаємин персонажів: ${pairs.length}</p>
        <a class="json-link" href="relations.json">Structured JSON / Структурований JSON</a>
        <ol>
${items}
        </ol>
    </main>
</body>
</html>
`, "utf8");

console.log(`Generated relations.json and relations-text.html with ${pairs.length} pairs.`);
