# 知冬

双击 [index.html](index.html) 即可离线阅读。也可以在仓库目录运行 `python -m http.server 8080`，访问 http://localhost:8080/ 。静态文件均使用相对路径，可用于 GitHub Pages。

## 阅读路线

- 历冬从武汉三天降温进入历史分布，再看逐年气候条纹。点话题读 2026 年同期材料，展开查看小时重建。2024 年词云仅作独立对照。
- 见冬可调整急转窗口，播放冬季地图，点击地图、排行和趋势图切换地区或年份。2023 年 12 月回放使用独立的日期轴。
- 解冬对照三种海温位相，在地区矩阵中选择一行查看分布、回归区间与残差。
- 应冬比较固定人口情景下的暴露与危险性，查看历史条件概率。选定地区和冬季可保存 1080 × 1440 PNG 图谱，或导出当地 25 冬 CSV。

## 数据和代码

- index.html 包含四章及方法附录。app.js 负责封面、导航与部分图表，atlas.js 提供地图、绘图函数和共享选择状态，chapters.js 负责各章交互与海报。
- style.css、tokens.css 和 base.css 提供样式。vendor 目录含 Apache ECharts 5.6.0 和相应许可文件。
- data.js 与 research.js 为离线数据。需要重新计算时，在仓库同级保留原有“数据”目录及其子目录结构，包括 01 目录下的方法与脚本、气温格点及掩膜。使用装有 pandas、NumPy 及原分析模块 engine 所需依赖的 Python 环境，在仓库内依次运行 `python export.py` 和 `python research.py`。原始资料不随静态站点发布。

## 读图边界

武汉 2026 年 12 月使用 Open-Meteo 格点历史重建。历史分布使用武汉天河站，资料口径不同。2024 年 12 月 V2EX 讨论作为单独案例，不能代表武汉此次降温的公众反馈。尚无授权校园对照照片。

历史分析使用 NOAA CPC 2000/01 至 2024/25 冬季。地图基于研究格点，公开展示前需复核地图规范。香港、澳门缺少有效急转统计。地区趋势区间未校正自相关和多重比较。四象限默认要求两项趋势的 95% 区间均不含零，可切换查看斜率方向。

暴露使用固定的 WorldPop 2020 人口分布。危险性权重、窗口敏感性和历史条件频率用于比较，不能直接推断损失或预报未来。具体算法、样本口径和来源见网页末尾。

## 第一阶段复算

在上述步骤后运行 python stage.py 和 python thresholds.py。需 scipy、scikit-learn、pandas 和原分析依赖，小时输入为同级数据目录的 06_武汉近期事件/小时重建补充.json。输出 findings.js 与 10_第一阶段分析下的统计表。voices.js 对应同期公开讨论编码表，日期为 2026 年 12 月的日号。story.js 管理同日话题、配对图、地区画像和动态解读。网页直接离线运行无需 Python。

## 第二阶段交互与观测
explore.js 与 explore.css 提供气候长卷、模拟实验、径向历法、相邻日桑基图、地区脉搏、海温联动、人口图与雪花。保持 index.html 相对路径，可直接离线运行。在仓库运行 python station.py，从同级数据目录的 06_武汉近期事件/ZHHH_METAR.csv 校验时间连续性并生成 station.js。

[天河机场原始查询](https://mesonet.agron.iastate.edu/cgi-bin/request/asos.py?station=ZHHH&data=tmpc&data=wxcodes&year1=2026&month1=12&day1=1&year2=2026&month2=12&day2=16&tz=Asia%2FShanghai&format=onlycomma&latlon=no&elev=no&missing=M&trace=T&direct=no&report_type=1&report_type=2) · 北京时间，2026 年 12 月 1—15 日，每日 24 个时次。tmpc 为摄氏度，wxcodes 为天气现象报告，M 不当作晴天。整点极值与连续极值有区别。历史主分析保留 25 冬，1979 年以来更早资料未经过相同处理与覆盖验证。

## 第三阶段

river.js 绘制武汉城市示意，journey.js 与 journey.css 负责日期联动、滚动回放、动效和海温地图。浏览器可离线读取 pacific.js。重算时需要 NumPy、netCDF4 和数据/03_气候指数目录内的 75 个月文件，执行 python pacific.py。来源为 [NOAA NCEI ERSSTv5](https://www.ncei.noaa.gov/pub/data/cmb/ersst/v5/netcdf/)，命名 ersst.v5.YYYYMM.nc。距平基准为研究期 25 个冬季均值，保存单位为百分之一摄氏度，缺失码 −9999。

## 第四轮交互优化
副标题为「跨越太平洋，探寻中国冬季的冷暖之变」。river.js 使用长江大桥与黄鹤楼的组合江景。journey.js 独立管理雨雪粒子与日期切换，曲线延迟 125 毫秒同步。mechanism.js 提供中性、厄尔尼诺、拉尼娜三种海气状态，自动演示每 8.5 秒切换一次，示例按钮联动同位相最近的样本冬季。示意图不用于推断实测风速、流速或温跃层深度。原理参考 [NOAA Ocean Service](https://oceanservice.noaa.gov/facts/ninonina.html)。
