(function () {
    "use strict";

    const root = document.getElementById("relations-text-export");
    const list = root && root.querySelector(".relations-text-list");
    const characters = window.CHARACTERS;
    const relations = window.RELATIONS;
    if (!root || !list || !characters || !relations) return;

    const people = new Map(characters.map(person => [person.id, person]));

    function name(personId, language) {
        const person = people.get(personId);
        if (!person) return personId;
        const displayName = relations.names && relations.names[personId]
            ? relations.names[personId][language]
            : person.name[language];
        return displayName.split(" \\\\ ")[0];
    }

    const items = relations.links
        .filter(link => people.has(link[0]) && people.has(link[1]))
        .map(link => {
            const a = link[0];
            const b = link[1];
            const types = Array.isArray(link[2]) ? link[2] : [link[2], link[2]];

            const item = document.createElement("li");

            const pair = document.createElement("strong");
            pair.textContent = name(a, "en") + " & " + name(b, "en") + " / " + name(a, "uk") + " & " + name(b, "uk");

            const relationType = document.createElement("p");
            relationType.append(document.createTextNode("Relationship / Взаємини: "));
            relationType.append(document.createTextNode(
                types.map(type => relations.types[type].en).join(" / ") +
                " / " +
                types.map(type => relations.types[type].uk).join(" / ")
            ));

            const uk = document.createElement("p");
            uk.lang = "uk";
            uk.append(document.createTextNode("UA: " + link[3]));

            const en = document.createElement("p");
            en.lang = "en";
            en.append(document.createTextNode("EN: " + link[4]));

            item.append(pair, relationType, uk, en);
            return item;
        });

    list.replaceChildren(...items);
})();
