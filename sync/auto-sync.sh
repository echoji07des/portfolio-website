#!/bin/sh
# Автосинхронізація сайту. Windows запускає її у фоні кожні 5 хвилин (див. «Увімкнути автосинхронізацію.bat»).
# Змін немає — підтягує нове з GitHub. Є зміни — публікує їх, щойно файли не мінялися від минулої перевірки,
# тобто приблизно через 5–10 хвилин після останнього збереження.
# Журнал: .git/auto-sync.log. Якщо щось не так, відкривається site-sync-error.txt поруч із папкою проєкту.

export GIT_TERMINAL_PROMPT=0 GCM_INTERACTIVE=never
gitdir=$(git rev-parse --absolute-git-dir) || exit 0
log="$gitdir/auto-sync.log"
state="$gitdir/auto-sync.state"
error="../site-sync-error.txt"

note() {
    echo "$(date '+%Y-%m-%d %H:%M') $1" >> "$log"
    tail -n 300 "$log" > "$log.tmp" && mv "$log.tmp" "$log"
}

# Код 2 — показати вікно з помилкою. Про ту саму помилку вдруге не нагадує
fail() {
    note "ПОМИЛКА: $1"
    text="Сайт не синхронізовано. $1
Твої зміни на місці, нічого не втрачено. Надішли цей текст Claude."
    [ "$(cat "$error" 2>/dev/null)" = "$text" ] && exit 0
    echo "$text" > "$error"
    exit 2
}

main() {
    # Хтось саме працює з git — не заважаємо
    for busy in rebase-merge rebase-apply MERGE_HEAD CHERRY_PICK_HEAD index.lock; do
        [ -e "$gitdir/$busy" ] && { note "git зайнятий ($busy), пропускаю"; exit 0; }
    done

    git fetch -q origin main 2>/dev/null || { note "немає зв'язку з GitHub"; exit 0; }

    if [ -n "$(git status --porcelain)" ]; then
        # Відбиток усіх незбережених змін: змінився від минулого разу — робота ще триває
        now=$({ git status --porcelain; git diff HEAD --binary; git ls-files -o --exclude-standard -z | xargs -0 -r git hash-object; } 2>/dev/null | git hash-object --stdin)
        if [ "$now" != "$(cat "$state" 2>/dev/null)" ]; then
            echo "$now" > "$state"
            note "є нові зміни, чекаю, поки робота закінчиться"
            exit 0
        fi
        # Зламаний скрипт на живий сайт не пускаємо (якщо на пристрої є Node)
        if command -v node >/dev/null 2>&1; then
            for file in *.js; do
                node --check "$file" 2>/dev/null || fail "У файлі $file помилка в коді, тому сайт не оновлено."
            done
        fi
    elif [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ]; then
        rm -f "$error"
        note "усе однакове"
        exit 0
    fi

    if out=$(sh publish.sh 2>&1); then
        rm -f "$error" "$state"
        note "синхронізовано"
    else
        fail "$(echo "$out" | sed -n 's/^НЕ ОПУБЛІКОВАНО: /Причина: /p')"
    fi
}

main
exit
