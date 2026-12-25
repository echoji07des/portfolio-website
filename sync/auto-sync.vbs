' Runs auto-sync.sh without a window. If it reports an error, opens the text file with the reason.
Dim fso, sh, root, code
Set fso = CreateObject("Scripting.FileSystemObject")
Set sh = CreateObject("WScript.Shell")
root = fso.GetParentFolderName(fso.GetParentFolderName(WScript.ScriptFullName))
sh.CurrentDirectory = root
code = sh.Run("git -c alias.autosync=""!sh sync/auto-sync.sh"" autosync", 0, True)
If code = 2 Then sh.Run "notepad.exe """ & fso.GetParentFolderName(root) & "\site-sync-error.txt""", 1, False
