# 银川九中 · 校园漫游

[在线漫游](https://yc9-campus-walk.balmy-charm-7474.chatgpt.site/)

依据校园平面图、照片和回忆制作的非官方三维漫游。室内细节与楼梯尺寸是近似复原。

## 运行

在电脑浏览器打开 index.html，保留同目录的脚本和贴图。开发时可用 Python 运行 `python -m http.server 8080`，访问 http://localhost:8080/ 。可直接用静态网页服务发布。

- WASD 行走，Shift 加速，空格跳跃。速度可以用滑块调节。
- 鼠标拖动或用方向键转头。V 在平视和低头之间切换，B 切换步伐起伏。
- 点击下方地点可以直接进入馆内看台、食堂楼梯或教学楼。食堂一楼从左侧梯段上行，到平台右转折返。
- F 切换鸟瞰。G 查看取景集，E 在白棚长椅坐下或起身。

## 开发

campus.js 包含建模、碰撞、渲染和输入处理。修改台阶时同步检查 flight13、gymRuns、groundAt、eyeFloor 和 pose13。用 Node.js 在项目目录运行 `node test13.cjs`，检查楼梯往返、讲台、跳跃、加速、镜头和地点入口。
