#!/bin/sh
# Публікує сайт: зберігає всі зміни, підтягує нове з GitHub і відправляє назад.
# Запускати подвійним кліком по «Опублікувати сайт.bat» у цій же папці.

stop() {
    echo
    echo "НЕ ОПУБЛІКОВАНО: $1"
    exit 1
}

# Усе в одній функції: скрипт прочитаний цілком, тож може оновити й сам себе під час pull
main() {
    branch=$(git symbolic-ref --short -q HEAD)
    [ "$branch" = "main" ] || stop "відкрита не гілка main. Покажи це вікно Claude."

    git add -A || stop "не вдалося зібрати зміни. Покажи це вікно Claude."

    marked=$(git grep --cached -lE '^(<{7}|>{7}) ')
    if [ -n "$marked" ]; then
        echo "$marked"
        stop "у цих файлах лишилися сліди git-конфлікту. Покажи це вікно Claude."
    fi

    if git diff --cached --quiet; then
        echo "Нових змін на цьому пристрої немає."
    else
        echo "Що змінено:"
        git -c core.quotepath=false diff --cached --name-status
        git commit -q -m "Оновлення сайту $(date '+%Y-%m-%d %H:%M')" || stop "не вдалося зробити commit."
    fi

    echo
    echo "Підтягую нове з GitHub..."
    git fetch -q origin main || stop "немає зв'язку з GitHub. Зміни збережені на цьому пристрої, спробуй ще раз пізніше."
    if ! git rebase -q origin/main; then
        git rebase --abort
        stop "той самий рядок змінено тут і на GitHub. Твої зміни збережені. Покажи це вікно Claude."
    fi

    if [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ]; then
        echo "Готово: тут і на GitHub однакова версія."
        exit 0
    fi

    git push -q origin HEAD:main || stop "GitHub не прийняв зміни. Вони збережені на цьому пристрої, спробуй ще раз."
    echo "Готово! Сайт оновиться за кілька хвилин, потім натисни Ctrl+F5."
}

main
exit
