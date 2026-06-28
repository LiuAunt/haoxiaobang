@echo off
chcp 65001 >nul

powershell -NoProfile -Command "Test-NetConnection -ComputerName 127.0.0.1 -Port 3306 | Select-Object ComputerName,RemotePort,TcpTestSucceeded"

