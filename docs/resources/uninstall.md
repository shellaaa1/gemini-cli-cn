# 卸载 CLI

您的卸载方法取决于您如何运行 CLI。按照 npx 或全局 npm 安装的说明操作。

## 方法 1：使用 npx

npx 从临时缓存运行包，无需永久安装。要"卸载" CLI，您必须清除此缓存，这将删除 gemini-cli 和之前用 npx 执行的任何其他包。

npx 缓存是您主 npm 缓存文件夹内名为 `_npx` 的目录。您可以通过运行 `npm config get cache` 找到您的 npm 缓存路径。

**对于 macOS / Linux**

```bash
# 路径通常是 ~/.npm/_npx
rm -rf "$(npm config get cache)/_npx"
```

**对于 Windows (PowerShell)**

```powershell
# 路径通常是 $env:LocalAppData\npm-cache\_npx
Remove-Item -Path (Join-Path $env:LocalAppData "npm-cache\_npx") -Recurse -Force
```

## 方法 2：使用 npm（全局安装）

如果您全局安装了 CLI（例如 `npm install -g @google/gemini-cli`），使用带 `-g` 标志的 `npm uninstall` 命令删除它。

```bash
npm uninstall -g @google/gemini-cli
```

此命令从您的系统完全删除包。

## 方法 3：Homebrew

如果您使用 Homebrew 全局安装了 CLI（例如 `brew install gemini-cli`），使用 `brew uninstall` 命令删除它。

```bash
brew uninstall gemini-cli
```

## 方法 4：MacPorts

如果您使用 MacPorts 全局安装了 CLI（例如 `sudo port install gemini-cli`），使用 `port uninstall` 命令删除它。

```bash
sudo port uninstall gemini-cli
```