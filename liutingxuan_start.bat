@echo off
rem 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
rem 说明：一键启动项目（后端 9325）并自动打开前端首页
chcp 65001 >nul
setlocal
cd /d "%~dp0backend"

if not exist "node_modules" (
  echo [1/3] 未检测到依赖，正在安装...
  call cnpm i
  if errorlevel 1 call npm i
) else (
  echo [1/3] 依赖已就绪
)

echo [2/3] 启动后端服务（端口 9325）...
start /b "" cmd /c "npm start"

echo [3/3] 等待服务就绪并打开前端首页...
ping -n 4 127.0.0.1 >nul
start "" "http://localhost:9325/"

echo.
echo 项目已启动：http://localhost:9325/
echo 关闭本窗口即可停止后端服务。
pause
endlocal