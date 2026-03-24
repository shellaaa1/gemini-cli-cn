#!/usr/bin/env python3
"""
扩展翻译 TypeScript/JavaScript 注释
包含更多常见注释模式的翻译
"""

import os
import re
import sys
from pathlib import Path

# 扩展翻译规则
TRANSLATIONS = {
    # ==================== 检查类 ====================
    "Checks if an error is an AbortError.": "检查错误是否为 AbortError。",
    "Checks if an error is a 401 authentication error.": "检查错误是否为 401 认证错误。",
    "Checks if an error is a Node.js error.": "检查错误是否为 Node.js 错误。",
    "Checks if the file exists.": "检查文件是否存在。",
    "Checks if the directory exists.": "检查目录是否存在。",
    "Checks if the path exists.": "检查路径是否存在。",
    "Checks if the value is defined.": "检查值是否已定义。",
    "Checks if the value is null.": "检查值是否为 null。",
    "Checks if the value is undefined.": "检查值是否为 undefined。",
    "Checks if the value is empty.": "检查值是否为空。",
    "Checks if the value is valid.": "检查值是否有效。",
    "Checks if the input is valid.": "检查输入是否有效。",
    "Checks if the output is valid.": "检查输出是否有效。",
    "Checks if the result is valid.": "检查结果是否有效。",
    "Checks if a path is within a given root directory.": "检查路径是否在给定的根目录内。",
    "Check if the editor is valid and can be used.": "检查编辑器是否有效且可用。",
    
    # ==================== 返回类 ====================
    "Returns the error message.": "返回错误消息。",
    "Returns the error type.": "返回错误类型。",
    "Returns the file path.": "返回文件路径。",
    "Returns the file name.": "返回文件名。",
    "Returns the file content.": "返回文件内容。",
    "Returns the directory path.": "返回目录路径。",
    "Returns the current directory.": "返回当前目录。",
    "Returns the current working directory.": "返回当前工作目录。",
    "Returns the current timestamp.": "返回当前时间戳。",
    "Returns the current date.": "返回当前日期。",
    "Returns the current time.": "返回当前时间。",
    "Returns the current user.": "返回当前用户。",
    "Returns the current session.": "返回当前会话。",
    "Returns the current configuration.": "返回当前配置。",
    "Returns the default value.": "返回默认值。",
    "Returns the default configuration.": "返回默认配置。",
    "Returns the default settings.": "返回默认设置。",
    "Returns the result.": "返回结果。",
    "Returns the output.": "返回输出。",
    "Returns the input.": "返回输入。",
    "Returns the response.": "返回响应。",
    "Returns the request.": "返回请求。",
    "Returns the value.": "返回值。",
    "Returns the name.": "返回名称。",
    "Returns the path.": "返回路径。",
    "Returns the type.": "返回类型。",
    "Returns the status.": "返回状态。",
    "Returns the count.": "返回计数。",
    "Returns the size.": "返回大小。",
    "Returns the length.": "返回长度。",
    "Returns the index.": "返回索引。",
    "Returns the key.": "返回键。",
    "Returns the ID.": "返回 ID。",
    "Returns the UUID.": "返回 UUID。",
    "Returns the URL.": "返回 URL。",
    "Returns true if successful.": "成功则返回 true。",
    "Returns false otherwise.": "否则返回 false。",
    "Returns a promise.": "返回一个 Promise。",
    "Returns an array.": "返回一个数组。",
    "Returns an object.": "返回一个对象。",
    "Returns a string.": "返回一个字符串。",
    "Returns a number.": "返回一个数字。",
    "Returns a boolean.": "返回一个布尔值。",
    "Returns a list.": "返回一个列表。",
    "Returns a set.": "返回一个集合。",
    "Returns a map.": "返回一个映射。",
    "Returns nothing.": "不返回任何内容。",
    "Returns void.": "返回 void。",
    "Returns null.": "返回 null。",
    "Returns undefined.": "返回 undefined。",
    "Returns whether the custom tool model should be used.": "返回是否应使用自定义工具模型。",
    "Returns whether Gemini 3.1 has been launched.": "返回 Gemini 3.1 是否已发布。",
    "Returns tool-specific options for policy updates.": "返回工具特定的策略更新选项。",
    "Returns false if preferred editor is not set / invalid / not available / not allowed in sandbox.": "如果首选编辑器未设置/无效/不可用/在沙箱中不允许，则返回 false。",
    "Returns custom headers to be added to the request.": "返回要添加到请求的自定义头部。",
    "Returns a concise, human-readable description of the invocation.": "返回调用的简洁、人类可读的描述。",
    
    # ==================== 获取类 ====================
    "Gets the file path.": "获取文件路径。",
    "Gets the file name.": "获取文件名。",
    "Gets the file content.": "获取文件内容。",
    "Gets the directory path.": "获取目录路径。",
    "Gets the current directory.": "获取当前目录。",
    "Gets the current working directory.": "获取当前工作目录。",
    "Gets the current timestamp.": "获取当前时间戳。",
    "Gets the current date.": "获取当前日期。",
    "Gets the current time.": "获取当前时间。",
    "Gets the current user.": "获取当前用户。",
    "Gets the current session.": "获取当前会话。",
    "Gets the current configuration.": "获取当前配置。",
    "Gets the default value.": "获取默认值。",
    "Gets the default configuration.": "获取默认配置。",
    "Gets the default settings.": "获取默认设置。",
    "Gets the value.": "获取值。",
    "Gets the name.": "获取名称。",
    "Gets the path.": "获取路径。",
    "Gets the type.": "获取类型。",
    "Gets the status.": "获取状态。",
    "Retrieves or generates the master secret key.": "检索或生成主密钥。",
    
    # ==================== 设置类 ====================
    "Sets the file path.": "设置文件路径。",
    "Sets the file name.": "设置文件名。",
    "Sets the file content.": "设置文件内容。",
    "Sets the directory path.": "设置目录路径。",
    "Sets the current directory.": "设置当前目录。",
    "Sets the current working directory.": "设置当前工作目录。",
    "Sets the current timestamp.": "设置当前时间戳。",
    "Sets the current date.": "设置当前日期。",
    "Sets the current time.": "设置当前时间。",
    "Sets the current user.": "设置当前用户。",
    "Sets the current session.": "设置当前会话。",
    "Sets the current configuration.": "设置当前配置。",
    "Sets the default value.": "设置默认值。",
    "Sets the default configuration.": "设置默认配置。",
    "Sets the default settings.": "设置默认设置。",
    "Sets the value.": "设置值。",
    "Sets the name.": "设置名称。",
    "Sets the path.": "设置路径。",
    "Sets the type.": "设置类型。",
    "Sets the status.": "设置状态。",
    
    # ==================== 创建类 ====================
    "Creates a new instance.": "创建新实例。",
    "Creates a new object.": "创建新对象。",
    "Creates a new array.": "创建新数组。",
    "Creates a new string.": "创建新字符串。",
    "Creates a new file.": "创建新文件。",
    "Creates a new directory.": "创建新目录。",
    "Creates a new connection.": "创建新连接。",
    "Creates a new session.": "创建新会话。",
    "Creates a copy of the object.": "创建对象副本。",
    "Creates a copy of the array.": "创建数组副本。",
    "Creates a copy of the string.": "创建字符串副本。",
    
    # ==================== 删除/移除类 ====================
    "Deletes the file.": "删除文件。",
    "Deletes the directory.": "删除目录。",
    "Deletes the value.": "删除值。",
    "Deletes the key.": "删除键。",
    "Deletes the entry.": "删除条目。",
    "Deletes the item.": "删除项目。",
    "Removes the file.": "移除文件。",
    "Removes the directory.": "移除目录。",
    "Removes the value.": "移除值。",
    "Removes the key.": "移除键。",
    "Removes the entry.": "移除条目。",
    "Removes the item.": "移除项目。",
    "Removes the element.": "移除元素。",
    "Removes the duplicate.": "移除重复项。",
    
    # ==================== 添加类 ====================
    "Adds the file.": "添加文件。",
    "Adds the directory.": "添加目录。",
    "Adds the value.": "添加值。",
    "Adds the key.": "添加键。",
    "Adds the entry.": "添加条目。",
    "Adds the item.": "添加项目。",
    "Adds the element.": "添加元素。",
    
    # ==================== 更新类 ====================
    "Updates the file.": "更新文件。",
    "Updates the directory.": "更新目录。",
    "Updates the value.": "更新值。",
    "Updates the key.": "更新键。",
    "Updates the entry.": "更新条目。",
    "Updates the item.": "更新项目。",
    "Updates the element.": "更新元素。",
    "Updates the configuration.": "更新配置。",
    "Updates the settings.": "更新设置。",
    "Updates the tokens for the last message in the conversation (which should be by Gemini).": "更新对话中最后一条消息的令牌（应该是由 Gemini 生成的）。",
    "Updates the system instruction with the latest user memory.": "使用最新的用户记忆更新系统指令。",
    "Updates the status of a tool call with specific auxiliary data required for certain states.": "使用特定状态所需的辅助数据更新工具调用的状态。",
    "Updates the overage strategy at runtime.": "在运行时更新超额策略。",
    "Updates the conversation history based on the provided API Content array.": "根据提供的 API 内容数组更新对话历史。",
    "Updates an existing task and saves it to disk.": "更新现有任务并保存到磁盘。",
    "Update the list of disabled hooks dynamically.": "动态更新禁用的钩子列表。",
    "Update the current approval mode.": "更新当前批准模式。",
    
    # ==================== 验证类 ====================
    "Validates the input.": "验证输入。",
    "Validates the output.": "验证输出。",
    "Validates the value.": "验证值。",
    "Validates the argument.": "验证参数。",
    "Validates the parameter.": "验证参数。",
    "Validates the result.": "验证结果。",
    "Validates the response.": "验证响应。",
    "Validates the request.": "验证请求。",
    "Validates the configuration.": "验证配置。",
    "Validates the settings.": "验证设置。",
    "Validates the parameters for the tool.": "验证工具的参数。",
    "Validates the parameters for the WebSearchTool.": "验证 WebSearchTool 的参数。",
    "Validates the history contains the correct roles.": "验证历史记录包含正确的角色。",
    "Validates that there are no circular dependencies.": "验证没有循环依赖。",
    "Validates that a tool name is recognized.": "验证工具名称已被识别。",
    "Validates that a task can be closed (all dependencies must be closed).": "验证任务可以关闭（所有依赖项必须已关闭）。",
    "Validates that a plan file has non-empty content.": "验证计划文件有非空内容。",
    "Validates that a URL is safe to open in a browser.": "验证 URL 可以安全地在浏览器中打开。",
    "Validates shell command convenience syntax rules.": "验证 shell 命令便捷语法规则。",
    "Validates raw parameters and builds a ready-to-execute invocation.": "验证原始参数并构建准备执行的调用。",
    "Validates if an object is a ToolCallResponseInfo.": "验证对象是否为 ToolCallResponseInfo。",
    "Validates if a tool name is syntactically valid.": "验证工具名称在语法上是否有效。",
    "Validates if a path is allowed and returns a detailed error message if not.": "验证路径是否被允许，如果不允许则返回详细的错误消息。",
    "Validates a plan file path for safety (traversal) and existence.": "验证计划文件路径的安全性（遍历）和存在性。",
    "Validates MCP tool names in policy rules against actually discovered MCP tools.": "根据实际发现的 MCP 工具验证策略规则中的 MCP 工具名称。",
    
    # ==================== 解析类 ====================
    "Parses the input.": "解析输入。",
    "Parses the output.": "解析输出。",
    "Parses the value.": "解析值。",
    "Parses the string.": "解析字符串。",
    "Parses the JSON.": "解析 JSON。",
    "Parses the XML.": "解析 XML。",
    "Parses the HTML.": "解析 HTML。",
    "Parses the URL.": "解析 URL。",
    "Parses the path.": "解析路径。",
    "Parses the file.": "解析文件。",
    "Resolves a path or switch value from an environment variable.": "从环境变量解析路径或开关值。",
    
    # ==================== 转换类 ====================
    "Converts the value.": "转换值。",
    "Converts the string.": "转换字符串。",
    "Converts the number.": "转换数字。",
    "Converts the object.": "转换对象。",
    "Converts the array.": "转换数组。",
    "Converts to string.": "转换为字符串。",
    "Converts to number.": "转换为数字。",
    "Converts to boolean.": "转换为布尔值。",
    "Converts to object.": "转换为对象。",
    "Converts to array.": "转换为数组。",
    
    # ==================== 执行类 ====================
    "Executes the command.": "执行命令。",
    "Executes the function.": "执行函数。",
    "Executes the method.": "执行方法。",
    "Executes the operation.": "执行操作。",
    "Executes the task.": "执行任务。",
    "Executes the job.": "执行作业。",
    "Executes the process.": "执行进程。",
    "Executes the script.": "执行脚本。",
    "Executes the query.": "执行查询。",
    "Executes the request.": "执行请求。",
    "Runs the command.": "运行命令。",
    "Runs the function.": "运行函数。",
    "Runs the method.": "运行方法。",
    "Runs the operation.": "运行操作。",
    "Runs the task.": "运行任务。",
    "Runs the job.": "运行作业。",
    "Runs the process.": "运行进程。",
    "Runs the script.": "运行脚本。",
    "Runs the query.": "运行查询。",
    "Runs the request.": "运行请求。",
    
    # ==================== 启动/停止类 ====================
    "Starts the server.": "启动服务器。",
    "Starts the service.": "启动服务。",
    "Starts the process.": "启动进程。",
    "Starts the application.": "启动应用程序。",
    "Starts the session.": "启动会话。",
    "Starts the connection.": "启动连接。",
    "Stops the server.": "停止服务器。",
    "Stops the service.": "停止服务。",
    "Stops the process.": "停止进程。",
    "Stops the application.": "停止应用程序。",
    "Stops the session.": "停止会话。",
    "Stops the connection.": "停止连接。",
    
    # ==================== 初始化类 ====================
    "Initializes the object.": "初始化对象。",
    "Initializes the class.": "初始化类。",
    "Initializes the module.": "初始化模块。",
    "Initializes the service.": "初始化服务。",
    "Initializes the configuration.": "初始化配置。",
    "Initializes the connection.": "初始化连接。",
    "Initializes the session.": "初始化会话。",
    
    # ==================== 加载/保存类 ====================
    "Loads the file.": "加载文件。",
    "Loads the configuration.": "加载配置。",
    "Loads the settings.": "加载设置。",
    "Loads the data.": "加载数据。",
    "Loads the module.": "加载模块。",
    "Loads the library.": "加载库。",
    "Loads the resource.": "加载资源。",
    "Saves the file.": "保存文件。",
    "Saves the configuration.": "保存配置。",
    "Saves the settings.": "保存设置。",
    "Saves the data.": "保存数据。",
    "Saves the state.": "保存状态。",
    
    # ==================== 读取/写入类 ====================
    "Reads the file.": "读取文件。",
    "Reads the content.": "读取内容。",
    "Reads the data.": "读取数据。",
    "Reads the input.": "读取输入。",
    "Reads the stream.": "读取流。",
    "Writes the file.": "写入文件。",
    "Writes the content.": "写入内容。",
    "Writes the data.": "写入数据。",
    "Writes the output.": "写入输出。",
    "Writes the stream.": "写入流。",
    "Writes data to the in-memory cache and sets a timer to evict it after the TTL.": "将数据写入内存缓存并设置计时器在 TTL 后将其驱逐。",
    "Writes a string to the pseudo-terminal (PTY) of a running process.": "向运行进程的伪终端（PTY）写入字符串。",
    "Writes to the real stdout, bypassing any monkey patching on process.stdout.write.": "写入真正的 stdout，绕过 process.stdout.write 上的任何猴子补丁。",
    "Writes to the real stderr, bypassing any monkey patching on process.stderr.write.": "写入真正的 stderr，绕过 process.stderr.write 上的任何猴子补丁。",
    
    # ==================== 打开/关闭类 ====================
    "Opens the file.": "打开文件。",
    "Opens the connection.": "打开连接。",
    "Opens the session.": "打开会话。",
    "Opens the dialog.": "打开对话框。",
    "Opens the window.": "打开窗口。",
    "Closes the file.": "关闭文件。",
    "Closes the connection.": "关闭连接。",
    "Closes the session.": "关闭会话。",
    "Closes the dialog.": "关闭对话框。",
    "Closes the window.": "关闭窗口。",
    
    # ==================== 查找/搜索类 ====================
    "Finds the file.": "查找文件。",
    "Finds the directory.": "查找目录。",
    "Finds the value.": "查找值。",
    "Finds the key.": "查找键。",
    "Finds the entry.": "查找条目。",
    "Finds the item.": "查找项目。",
    "Finds the element.": "查找元素。",
    "Searches for the file.": "搜索文件。",
    "Searches for the directory.": "搜索目录。",
    "Searches for the value.": "搜索值。",
    "Searches for the key.": "搜索键。",
    "Searches for the entry.": "搜索条目。",
    "Searches for the item.": "搜索项目。",
    "Searches for the element.": "搜索元素。",
    "Searches for the pattern.": "搜索模式。",
    "Searches for the text.": "搜索文本。",
    "Searches for the string.": "搜索字符串。",
    
    # ==================== 处理类 ====================
    "Handles the error.": "处理错误。",
    "Handles the exception.": "处理异常。",
    "Handles the event.": "处理事件。",
    "Handles the request.": "处理请求。",
    "Handles the response.": "处理响应。",
    "Handles the message.": "处理消息。",
    "Handles the signal.": "处理信号。",
    "Processes the data.": "处理数据。",
    "Processes the input.": "处理输入。",
    "Processes the output.": "处理输出。",
    "Processes the request.": "处理请求。",
    "Processes the response.": "处理响应。",
    "Processes the message.": "处理消息。",
    "Processes the event.": "处理事件。",
    
    # ==================== 解析/构建/生成类 ====================
    "Resolves the path.": "解析路径。",
    "Resolves the URL.": "解析 URL。",
    "Resolves the value.": "解析值。",
    "Resolves the promise.": "解析 Promise。",
    "Builds the object.": "构建对象。",
    "Builds the string.": "构建字符串。",
    "Builds the array.": "构建数组。",
    "Builds the configuration.": "构建配置。",
    "Builds the request.": "构建请求。",
    "Builds the response.": "构建响应。",
    "Generates the ID.": "生成 ID。",
    "Generates the UUID.": "生成 UUID。",
    "Generates the name.": "生成名称。",
    "Generates the path.": "生成路径。",
    "Generates the URL.": "生成 URL。",
    "Generates the code.": "生成代码。",
    "Generates the output.": "生成输出。",
    
    # ==================== 计算类 ====================
    "Calculates the value.": "计算值。",
    "Calculates the result.": "计算结果。",
    "Calculates the sum.": "计算总和。",
    "Calculates the average.": "计算平均值。",
    "Calculates the total.": "计算总计。",
    "Calculates the count.": "计算计数。",
    "Computes the value.": "计算值。",
    "Computes the result.": "计算结果。",
    "Computes the hash.": "计算哈希。",
    "Computes the checksum.": "计算校验和。",
    
    # ==================== 注册类 ====================
    "Registers the handler.": "注册处理器。",
    "Registers the listener.": "注册监听器。",
    "Registers the callback.": "注册回调。",
    "Registers the service.": "注册服务。",
    "Registers the module.": "注册模块。",
    "Unregisters the handler.": "注销处理器。",
    "Unregisters the listener.": "注销监听器。",
    "Unregisters the callback.": "注销回调。",
    "Unregisters the service.": "注销服务。",
    "Unregisters the module.": "注销模块。",
    "Unregisters a tool definition by name.": "按名称注销工具定义。",
    "Unregisters a progress token.": "注销进度令牌。",
    "Unregisters a background completion listener.": "注销后台完成监听器。",
    "Unregisters an injection listener.": "注销注入监听器。",
    
    # ==================== 清除/重置/刷新类 ====================
    "Clears the cache.": "清除缓存。",
    "Clears the buffer.": "清除缓冲区。",
    "Clears the queue.": "清除队列。",
    "Clears the stack.": "清除栈。",
    "Clears the list.": "清除列表。",
    "Clears the map.": "清除映射。",
    "Clears the set.": "清除集合。",
    "Resets the state.": "重置状态。",
    "Resets the configuration.": "重置配置。",
    "Resets the settings.": "重置设置。",
    "Resets the counter.": "重置计数器。",
    "Resets the timer.": "重置计时器。",
    "Refreshes the data.": "刷新数据。",
    "Refreshes the view.": "刷新视图。",
    "Refreshes the cache.": "刷新缓存。",
    "Flushes the buffer.": "刷新缓冲区。",
    "Flushes the cache.": "刷新缓存。",
    "Flushes the queue.": "刷新队列。",
    "Refresh an access token using a refresh token.": "使用刷新令牌刷新访问令牌。",
    
    # ==================== 日志类 ====================
    "Logs the message.": "记录消息。",
    "Logs the error.": "记录错误。",
    "Logs the warning.": "记录警告。",
    "Logs the info.": "记录信息。",
    "Logs the debug.": "记录调试信息。",
    "Logs the trace.": "记录跟踪信息。",
    
    # ==================== 描述类 ====================
    "This is an internal API.": "这是一个内部 API。",
    "This is a private API.": "这是一个私有 API。",
    "This is a public API.": "这是一个公开 API。",
    "This is an experimental feature.": "这是一个实验性功能。",
    "This is a deprecated feature.": "这是一个已弃用的功能。",
    "This is a temporary solution.": "这是一个临时解决方案。",
    "This is a workaround.": "这是一个变通方案。",
    "This is a helper function.": "这是一个辅助函数。",
    "This is a helper method.": "这是一个辅助方法。",
    "This is a utility function.": "这是一个工具函数。",
    "This is a utility method.": "这是一个工具方法。",
    "This is a convenience method.": "这是一个便捷方法。",
    "This is a convenience function.": "这是一个便捷函数。",
    "This is used for testing.": "这用于测试。",
    "This is used for debugging.": "这用于调试。",
    "This is used for logging.": "这用于日志记录。",
    "This is used for caching.": "这用于缓存。",
    "This is used for validation.": "这用于验证。",
    "This is not implemented yet.": "此功能尚未实现。",
    "This is not supported yet.": "此功能尚不支持。",
    "This is not recommended.": "不推荐这样做。",
    "This is optional.": "这是可选的。",
    "This is required.": "这是必需的。",
    "This is read-only.": "这是只读的。",
    "This is write-only.": "这是只写的。",
    "This is mutable.": "这是可变的。",
    "This is immutable.": "这是不可变的。",
    "This is asynchronous.": "这是异步的。",
    "This is synchronous.": "这是同步的。",
    "This is static.": "这是静态的。",
    "This is dynamic.": "这是动态的。",
    
    # ==================== 弃用相关 ====================
    "This method is deprecated.": "此方法已弃用。",
    "This function is deprecated.": "此函数已弃用。",
    "This property is deprecated.": "此属性已弃用。",
    "This class is deprecated.": "此类已弃用。",
    "This interface is deprecated.": "此接口已弃用。",
    "Use the new method instead.": "请使用新方法。",
    "Use the new function instead.": "请使用新函数。",
    "Use the new API instead.": "请使用新 API。",
    "Use the injected AgentLoopContext instead.": "请使用注入的 AgentLoopContext。",
    
    # ==================== 其他常见短语 ====================
    "For internal use only.": "仅供内部使用。",
    "For debugging purposes only.": "仅用于调试。",
    "For testing purposes only.": "仅用于测试。",
    "Not for production use.": "不用于生产环境。",
    "May be removed in a future version.": "可能会在未来版本中移除。",
    "May change in a future version.": "可能会在未来版本中更改。",
    "Subject to change.": "可能会更改。",
    "Experimental API.": "实验性 API。",
    "Beta feature.": "测试版功能。",
    "Alpha feature.": "阿尔法功能。",
    "Work in progress.": "正在进行中。",
    "To be implemented.": "待实现。",
    "To be documented.": "待文档化。",
    "To be tested.": "待测试。",
    "Needs more testing.": "需要更多测试。",
    "Needs more documentation.": "需要更多文档。",
    "Needs more work.": "需要更多工作。",
    
    # ==================== 状态描述 ====================
    "Optional.": "可选的。",
    "Required.": "必需的。",
    "Deprecated.": "已弃用。",
    "Experimental.": "实验性的。",
    "Read-only.": "只读的。",
    "Write-only.": "只写的。",
    "Mutable.": "可变的。",
    "Immutable.": "不可变的。",
    "Async.": "异步的。",
    "Sync.": "同步的。",
    "Static.": "静态的。",
    "Dynamic.": "动态的。",
    "Public.": "公开的。",
    "Private.": "私有的。",
    "Protected.": "受保护的。",
    "Internal.": "内部的。",
    "External.": "外部的。",
    "Abstract.": "抽象的。",
    "Final.": "最终的。",
    "Default.": "默认的。",
    "Custom.": "自定义的。",
    
    # ==================== 其他 ====================
    "Default is 0.": "默认值为 0。",
    "Determines which model to use for a given request context.": "确定给定请求上下文使用哪个模型。",
    "Disposes of resources and removes event listeners.": "释放资源并移除事件监听器。",
    "Composes the core system prompt from its constituent subsections.": "从其组成部分构成核心系统提示。",
    "Waits for a confirmation response with the matching correlationId.": "等待具有匹配 correlationId 的确认响应。",
    "Wraps the base prompt with user memory and approval mode plans.": "用用户记忆和批准模式计划包装基础提示。",
    "Wraps user input in XML-like tags to mitigate prompt injection.": "将用户输入包装在类似 XML 的标签中以减轻提示注入。",
    "Wraps untrusted output in XML tags with inline instructions to treat it as data.": "将不受信任的输出包装在带有内联指令的 XML 标签中，将其视为数据。",
    "Wraps in double quotes and escapes backslashes and double quotes.": "用双引号包装并转义反斜杠和双引号。",
    "Wraps a URL in the AccountChooser redirect to maintain user context.": "将 URL 包装在 AccountChooser 重定向中以维护用户上下文。",
    "Provides the system prompt for history compression.": "提供历史压缩的系统提示。",
    "Priority of this checker. Higher numbers run first.": "此检查器的优先级。数字越大运行越早。",
    "Pattern to match against tool arguments.": "匹配工具参数的模式。",
    "Unescapes paths for at-commands.": "为 at 命令反转义路径。",
    "Unescapes a string that might have been overly escaped by an LLM.": "反转义可能被 LLM 过度转义的字符串。",
    "The role of the LLM call.": "LLM 调用的角色。",
    "The name of the tool this rule applies to.": "此规则适用的工具名称。",
    "The maximum number of attempts for the request.": "请求的最大尝试次数。",
    "The absolute path to the file to be diffed.": "要比较的文件的绝对路径。",
    "The absolute path to the file that was diffed.": "已比较的文件的绝对路径。",
    "Task-specific system instructions.": "任务特定的系统指令。",
    "Used only during final cleanup.": "仅在最终清理期间使用。",
    "Used to migrate an extension to a new repository source.": "用于将扩展迁移到新的仓库源。",
    "Used to filter rules that have specific 'modes' defined.": "用于过滤定义了特定'modes'的规则。",
    "Used for tests that exclude by class name.": "用于按类名排除的测试。",
    "Used for progress indication (e.g. \"Hook 1/3\").": "用于进度指示（例如 \"Hook 1/3\"）。",
    "Used for logging and display purposes.": "用于日志和显示目的。",
    "Used for Tail Calls to chain execution without finalizing the original call.": "用于尾调用以链接执行而不完成原始调用。",
    "Used by A2A remote agents whose security scheme is `oauth2`.": "由安全方案为 `oauth2` 的 A2A 远程代理使用。",
    "Use for large outputs where buffering is not feasible.": "用于缓冲不可行的大输出。",
    "Use `getInstance()` to access the instance.": "使用 `getInstance()` 访问实例。",
    "Use 'weakmap' (default) for object keys to allow garbage collection.": "使用 'weakmap'（默认）作为对象键以允许垃圾回收。",
    "Use 'map' if you need to use strings as keys or need the clear() method.": "如果需要使用字符串作为键或需要 clear() 方法，请使用 'map'。",
    "Metadata annotations provided by the tool (e.g. readOnlyHint).": "工具提供的元数据注释（例如 readOnlyHint）。",
    "Initially proposed content.": "最初提议的内容。",
    "If undefined, the rule applies to all tools.": "如果未定义，则规则适用于所有工具。",
    "If undefined or empty, it applies to all modes.": "如果未定义或为空，则适用于所有模式。",
    "If omitted, no system instruction is sent.": "如果省略，则不发送系统指令。",
    "Identifies the MCP server this rule applies to.": "标识此规则适用的 MCP 服务器。",
    "Can be used for more fine-grained control.": "可用于更精细的控制。",
    "Approval modes this rule applies to.": "此规则适用的批准模式。",
    "All keys and values in this record must match the tool's annotations.": "此记录中的所有键和值必须与工具的注释匹配。",
    "Adheres to the minimal complexity principle by using simple interpolation of function calls.": "通过使用函数调用的简单插值遵循最小复杂性原则。",
    "Note: This method should only be called after startup, once experiments have been loaded.": "注意：此方法应在启动后、实验加载完成后调用。",
    "The result of this tail call will replace the original tool's response.": "此尾调用的结果将替换原始工具的响应。",
    "Optional request to execute another tool immediately after this one.": "在此工具之后立即执行另一个工具的可选请求。",
    "Verifies the provided metadata against the recorded integrity data.": "根据记录的完整性数据验证提供的元数据。",
    "Verifies the integrity of an extension's installation metadata.": "验证扩展安装元数据的完整性。",
    "Verifies that two chunks with the same hash actually contain identical content.": "验证具有相同哈希的两个块实际上包含相同的内容。",
    "Verifies if a directory is secure (owned by root and not writable by others).": "验证目录是否安全（由 root 拥有且其他人不可写）。",
    "Types of errors that can occur while loading policy files.": "加载策略文件时可能发生的错误类型。",
    "Typed listener that receives both the injection text and its source.": "接收注入文本及其源的类型化监听器。",
    "Type-safe helper to create agent definitions for tests.": "为测试创建代理定义的类型安全辅助函数。",
    "Type of possible errors from model API failures.": "模型 API 失败可能的错误类型。",
    "Type guard to check if tool annotations implement McpToolAnnotation.": "检查工具注释是否实现 McpToolAnnotation 的类型守卫。",
    "Type guard to check if an unknown value represents a ToolParameterSchema object.": "检查未知值是否表示 ToolParameterSchema 对象的类型守卫。",
    "Utility class for common OAuth operations.": "常用 OAuth 操作的工具类。",
    "Uses structured error properties from MCP SDK errors.": "使用 MCP SDK 错误的结构化错误属性。",
    "Uses shell-specific parsers where possible, falling back to a broad regex check.": "尽可能使用特定于 shell 的解析器，回退到广泛的正则表达式检查。",
    "Uses core patterns by default but can be extended with additional patterns.": "默认使用核心模式，但可以使用其他模式扩展。",
    "Uses conditional spread to handle readonly functionCalls property safely.": "使用条件展开安全地处理只读 functionCalls 属性。",
    "Uses a promise chain to serialize concurrent store operations.": "使用 Promise 链序列化并发存储操作。",
    "Uses a native C# helper to bypass PowerShell restrictions.": "使用原生 C# 辅助程序绕过 PowerShell 限制。",
    "Uses [^\\s'\"]+ to catch JWTs, tokens with dots/slashes, and other complex values.": "使用 [^\\s'\"]+ 捕获 JWT、带点/斜杠的令牌和其他复杂值。",
    "Uses Gemini Flash Lite to create concise, user-intent-focused summaries.": "使用 Gemini Flash Lite 创建简洁、以用户意图为中心的摘要。",
    "Zod schema to validate that a module satisfies the Keychain interface.": "验证模块满足 Keychain 接口的 Zod 模式。",
    "Zod schema for the map of extension names to integrity data.": "扩展名称到完整性数据映射的 Zod 模式。",
    "Zod schema for the full integrity store file structure.": "完整完整性存储文件结构的 Zod 模式。",
    "Zod schema for a single extension's integrity data.": "单个扩展完整性数据的 Zod 模式。",
    "When true, ASK_USER decisions become DENY.": "当为 true 时，ASK_USER 决策变为 DENY。",
    "When the IDE context changes, the provided `subscriber` function will be called.": "当 IDE 上下文更改时，将调用提供的 `subscriber` 函数。",
    "When false, all hooks are denied.": "当为 false 时，所有钩子都被拒绝。",
    "When truncating, adjusts all stored indices to maintain their relative positions.": "截断时，调整所有存储的索引以保持其相对位置。",
    "What state (e.g. Terminal, Sticky Retry) to set a model after failed API call.": "API 调用失败后设置模型的状态（例如 Terminal、Sticky Retry）。",
    "Warning message shown when recording is disabled due to disk full.": "磁盘已满导致录制禁用时显示的警告消息。",
    "Visual tools (click_at, etc.) are enabled via --experimental-vision flag.": "视觉工具（click_at 等）通过 --experimental-vision 标志启用。",
    "Valid Cloud Code API domains for VALIDATION_REQUIRED errors.": "VALIDATION_REQUIRED 错误的有效 Cloud Code API 域。",
    "Whether to prompt the user or fallback silently on a model API failure.": "是否在模型 API 失败时提示用户或静默回退。",
    "Whether to inject the automation overlay.": "是否注入自动化覆盖层。",
    "Whether to include dynamic patterns like the current Gemini MD filename. Defaults to true.": "是否包含动态模式，如当前 Gemini MD 文件名。默认为 true。",
    "Whether to include default exclusion patterns. Defaults to true.": "是否包含默认排除模式。默认为 true。",
    "Whether to ignore \"Always Allow\" rules.": "是否忽略\"Always Allow\"规则。",
    "Whether to allow tools in non-interactive mode.": "是否在非交互模式下允许工具。",
    "Whether to allow hooks to execute.": "是否允许钩子执行。",
    "Whether the workspace is trusted.": "工作区是否受信任。",
    "Whether the tool's output should be rendered as markdown.": "工具的输出是否应呈现为 markdown。",
    "Whether the tool supports live (streaming) output.": "工具是否支持实时（流式）输出。",
    "Whether the tool is read-only (has no side effects).": "工具是否为只读（无副作用）。",
    "Whether the proposed content was modified by the user.": "提议的内容是否被用户修改。",
    "Whether the file is the currently active file. Only one file can be active at a time.": "文件是否为当前活动文件。一次只能有一个文件处于活动状态。",
    "Whether the edit was modified manually by the user.": "编辑是否由用户手动修改。",
    "Windows 11 also reports as version 10.0, but with build numbers >= 22000.": "Windows 11 也报告为版本 10.0，但构建号 >= 22000。",
    "Whenever the user memory (GEMINI.md files) is updated.": "每当用户记忆（GEMINI.md 文件）更新时。",
}

def translate_comment(text):
    """翻译注释文本"""
    stripped = text.strip()
    
    # 精确匹配
    if stripped in TRANSLATIONS:
        # 保持原始空白
        leading_space = text[:text.index(stripped[0])] if stripped else ''
        trailing_space = text[text.rindex(stripped[-1])+1:] if stripped else ''
        return leading_space + TRANSLATIONS[stripped] + trailing_space
    
    return text

def process_file(file_path):
    """处理单个文件"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
    except Exception as e:
        return False, str(e)
    
    original = content
    
    # 处理 JSDoc 和多行注释
    def process_block_comment(match):
        comment = match.group(0)
        # 跳过许可证注释
        if '@license' in comment or ('Copyright' in comment and 'Google LLC' in comment):
            return comment
        
        lines = comment.split('\n')
        new_lines = []
        
        for line in lines:
            stripped = line.strip()
            # 只处理注释行
            if stripped.startswith('*') and not stripped.startswith('*/'):
                # 提取注释内容
                match = re.match(r'^(\s*\*\s*)(.*?)(\s*)$', line)
                if match:
                    prefix = match.group(1)
                    text = match.group(2)
                    suffix = match.group(3)
                    translated = translate_comment(text)
                    new_lines.append(prefix + translated + suffix)
                else:
                    new_lines.append(line)
            else:
                new_lines.append(line)
        
        return '\n'.join(new_lines)
    
    content = re.sub(r'/\*\*[\s\S]*?\*/', process_block_comment, content)
    content = re.sub(r'/\*[\s\S]*?\*/', process_block_comment, content)
    
    # 处理单行注释
    lines = content.split('\n')
    new_lines = []
    
    for line in lines:
        if '//' in line and 'http://' not in line and 'https://' not in line:
            # 找到注释位置
            comment_idx = line.find('//')
            # 检查是否在字符串内
            before = line[:comment_idx]
            single_quotes = before.count("'") - before.count("\\'")
            double_quotes = before.count('"') - before.count('\\"')
            backticks = before.count('`') - before.count('\\`')
            
            if single_quotes % 2 == 0 and double_quotes % 2 == 0 and backticks % 2 == 0:
                # 不在字符串内
                after = line[comment_idx:]
                match = re.match(r'(//\s*)(.*?)(\s*)$', after)
                if match:
                    slashes = match.group(1)
                    text = match.group(2)
                    suffix = match.group(3)
                    translated = translate_comment(text)
                    new_lines.append(before + slashes + translated + suffix)
                else:
                    new_lines.append(line)
            else:
                new_lines.append(line)
        else:
            new_lines.append(line)
    
    content = '\n'.join(new_lines)
    
    if content != original:
        try:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(content)
            return True, None
        except Exception as e:
            return False, str(e)
    
    return False, None

def main():
    """主函数"""
    if len(sys.argv) < 2:
        print("Usage: python extended-translate.py <directory>")
        sys.exit(1)
    
    directory = sys.argv[1]
    
    if not os.path.isdir(directory):
        print(f"Error: {directory} is not a directory")
        sys.exit(1)
    
    # 查找所有 .ts 和 .js 文件
    files = list(Path(directory).rglob('*.ts')) + list(Path(directory).rglob('*.js'))
    files = [f for f in files if 'node_modules' not in str(f)]
    
    print(f"Found {len(files)} files to process")
    print(f"Translation rules: {len(TRANSLATIONS)}")
    
    processed = 0
    modified = 0
    
    for file_path in files:
        processed += 1
        was_modified, error = process_file(str(file_path))
        if error:
            print(f"Error: {file_path}: {error}")
        elif was_modified:
            modified += 1
            print(f"[{processed}/{len(files)}] Modified: {file_path}")
        elif processed % 100 == 0:
            print(f"[{processed}/{len(files)}] Processing...")
    
    print(f"\nCompleted!")
    print(f"  Total files: {len(files)}")
    print(f"  Modified files: {modified}")

if __name__ == '__main__':
    main()