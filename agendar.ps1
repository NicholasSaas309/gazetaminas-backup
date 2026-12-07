# ============================================================
#  GAZETA MINAS - Agendador automatico (Windows)
#  Cria uma tarefa que roda 'atualizar.py' de X em X horas,
#  deixando o site sempre atualizado sozinho.
#
#  Como usar (clique direito > "Executar com PowerShell",
#  ou no terminal):
#      powershell -ExecutionPolicy Bypass -File agendar.ps1
#  Para remover depois:
#      powershell -ExecutionPolicy Bypass -File agendar.ps1 -Remover
# ============================================================
param(
  [int]$IntervaloHoras = 2,
  [switch]$Remover
)

$ErrorActionPreference = "Stop"
$nome   = "GazetaMinas_AtualizarNoticias"
$pasta  = Split-Path -Parent $MyInvocation.MyCommand.Definition
$script = Join-Path $pasta "atualizar.py"

if ($Remover) {
  Unregister-ScheduledTask -TaskName $nome -Confirm:$false -ErrorAction SilentlyContinue
  Write-Host "Tarefa '$nome' removida." -ForegroundColor Yellow
  return
}

$python = (Get-Command python -ErrorAction SilentlyContinue).Source
if (-not $python) { $python = (Get-Command py -ErrorAction SilentlyContinue).Source }
if (-not $python) { throw "Python nao encontrado. Instale em https://www.python.org/downloads/" }

$acao    = New-ScheduledTaskAction -Execute $python -Argument "`"$script`"" -WorkingDirectory $pasta
$gatilho = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) `
             -RepetitionInterval (New-TimeSpan -Hours $IntervaloHoras)
$config  = New-ScheduledTaskSettingsSet -StartWhenAvailable -DontStopOnIdleEnd `
             -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries

Register-ScheduledTask -TaskName $nome -Action $acao -Trigger $gatilho `
  -Settings $config -Description "Atualiza as noticias do GAZETA MINAS" -Force | Out-Null

Write-Host "OK! A tarefa '$nome' foi criada." -ForegroundColor Green
Write-Host "O site sera atualizado a cada $IntervaloHoras hora(s)." -ForegroundColor Green
Write-Host "Rodando a primeira atualizacao agora..." -ForegroundColor Cyan
& $python "$script"
