"use strict";

const siyuan = require("siyuan");
const { Plugin, Setting } = siyuan;

/* ================================================================== *
 * 图标统一 Icon Unify · swc-icon-unify
 * 把其他插件显示在顶栏 / Dock 上的图标，以及思源原生顶栏 / Dock 图标，
 * 统一替换为同一套黑白线条图标。可整批换风格，也可逐项指定图标或跳过。
 * 替换采用叠加方式（原 DOM 保留、CSS 隐藏），不改动思源内核依赖的节点结构。
 * ================================================================== */

const PLUGIN_NAME = "swc-icon-unify";
const CONF_NAME = "swc-icon-unify.json";
const CONFIG_TITLE = "图标统一";

const DEFAULT_CONF = {
    enabled: true,
    topbar: true,
    dock: true,
    native: true,
    pack: "line",
    iconStyle: "standard",
    stroke: 1.8,
    round: true,
    excluded: [PLUGIN_NAME],
    overrides: {}
};

/* ------------------------------------------------------------------ *
 * 图标风格预设：同一套线性图标，只按线宽分三档（统一圆头圆角）
 * stroke：1.5 纤细 / 1.8 标准 / 2.2 粗实
 * ------------------------------------------------------------------ */
const ICON_STYLES = [
    { id: "thin", label: "纤细", stroke: 1.5, round: true },
    { id: "standard", label: "标准", stroke: 1.8, round: true },
    { id: "bold", label: "粗实", stroke: 2.2, round: true }
];
function matchIconStyle(stroke) {
    const hit = ICON_STYLES.find((x) => x.stroke === Number(stroke));
    return hit ? hit.id : "standard";
}

/* ------------------------------------------------------------------ *
 * 图标集：24 × 24 画布，全部描边、无填充、圆角端点，同一套黑白线条
 * 每项：[ 中文名, 内部路径 ]
 * ------------------------------------------------------------------ */
const ICONS = {
    cube: ["方块", `<path d="M12 3.4l7.6 4.3v8.6L12 20.6l-7.6-4.3V7.7z"/><path d="M4.4 7.7L12 12l7.6-4.3M12 12v8.6"/>`],
    briefcase: ["公文包", `<rect x="3" y="7.2" width="18" height="12.6" rx="2.4"/><path d="M8.6 7.2V5.8A1.8 1.8 0 0 1 10.4 4h3.2a1.8 1.8 0 0 1 1.8 1.8v1.4M3 12.6h18"/>`],
    gallery: ["相册", `<rect x="7" y="3.8" width="13.2" height="11.4" rx="2.4"/><path d="M4.6 7.6A2 2 0 0 0 3 9.6v6.2a2.6 2.6 0 0 0 2.6 2.4h9.2"/><circle cx="11.4" cy="8" r="1.4"/><path d="M8.4 13.4l3-2.6 2.2 1.9 2-1.8 3 2.7"/>`],
    image: ["图片", `<rect x="3" y="4.6" width="18" height="14.8" rx="2.8"/><circle cx="8.4" cy="9.6" r="1.5"/><path d="M4 17.4l4.8-4.4 3.6 3.1 3.1-2.9 4.6 4.1"/>`],
    search: ["搜索", `<circle cx="11" cy="11" r="6.4"/><path d="M15.8 15.8l4.8 4.8"/>`],
    type: ["标题", `<path d="M5.2 6.6h13.6M12 6.6v11.6M9 18.2h6"/>`],
    bookmark: ["书签", `<path d="M6.4 4.4h11.2v15.4L12 15.8l-5.6 4z"/>`],
    cursor: ["指针", `<path d="M5.4 3.6l13.4 6.4-5.8 1.9 2.8 5.8-2.6 1.2-2.8-5.8-5 3.4z"/>`],
    layers: ["图层", `<path d="M12 3.8l8.6 4.6L12 13 3.4 8.4z"/><path d="M3.4 12.4L12 17l8.6-4.6"/><path d="M3.4 16.2L12 20.8l8.6-4.6"/>`],
    target: ["目标", `<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="4.4"/><circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none"/>`],
    list: ["列表", `<path d="M8.6 6.4h11M8.6 12h11M8.6 17.6h11"/><circle cx="4.6" cy="6.4" r="1" fill="currentColor" stroke="none"/><circle cx="4.6" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="4.6" cy="17.6" r="1" fill="currentColor" stroke="none"/>`],
    palette: ["调色盘", `<path d="M12 3.6a8.4 8.4 0 1 0 0 16.8c1.3 0 2.1-.9 2.1-1.9 0-.6-.3-1.1-.3-1.7 0-.9.7-1.5 1.7-1.5h2a3.1 3.1 0 0 0 3.1-3.1C20.6 7 16.8 3.6 12 3.6z"/><circle cx="7.9" cy="11.6" r=".95" fill="currentColor" stroke="none"/><circle cx="10.3" cy="8" r=".95" fill="currentColor" stroke="none"/><circle cx="14.6" cy="8.1" r=".95" fill="currentColor" stroke="none"/>`],
    graduation: ["学士帽", `<path d="M2.8 9.4L12 5l9.2 4.4L12 13.8z"/><path d="M6.6 11.4v4.3c1.4 1.3 3.3 2 5.4 2s4-.7 5.4-2v-4.3"/><path d="M20.4 9.8v5.2"/>`],
    shapes: ["形状", `<rect x="3.4" y="12.8" width="7.8" height="7.8" rx="1.6"/><circle cx="16.6" cy="16.5" r="4"/><path d="M11.6 3.4l4.6 7.2H7z"/>`],
    pencil: ["画笔", `<path d="M4.4 19.6l1-4.4L16 4.6a2 2 0 0 1 2.8 0l.6.6a2 2 0 0 1 0 2.8L8.8 18.6z"/><path d="M14.2 6.4l3.4 3.4M5.4 15.2l3.4 3.4"/>`],
    import: ["导入", `<path d="M12 3.8v11M7.8 10.6L12 14.8l4.2-4.2"/><path d="M4.4 15.8v2.4a1.8 1.8 0 0 0 1.8 1.8h11.6a1.8 1.8 0 0 0 1.8-1.8v-2.4"/>`],
    note: ["便签", `<rect x="5" y="3.8" width="14" height="16.4" rx="2.6"/><path d="M8.6 8.6h6.8M8.6 12.4h6.8M8.6 16.2h4"/>`],
    archive: ["归档", `<rect x="3.4" y="4.4" width="17.2" height="4.4" rx="1.4"/><path d="M5 8.8v9.2a1.8 1.8 0 0 0 1.8 1.8h10.4a1.8 1.8 0 0 0 1.8-1.8V8.8M9.8 12.6h4.4"/>`],
    send: ["纸飞机", `<path d="M20.6 3.6L3.8 9.8l6.2 2.6 2.6 6.2z"/><path d="M20.6 3.6L10 12.4"/>`],
    appWindow: ["窗口", `<rect x="3" y="4.8" width="18" height="14.4" rx="2.6"/><path d="M3 9.2h18"/><circle cx="6.2" cy="7" r=".8" fill="currentColor" stroke="none"/><circle cx="8.8" cy="7" r=".8" fill="currentColor" stroke="none"/>`],
    home: ["主页", `<path d="M4 10.6L12 4l8 6.6v8.2a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 18.8z"/><path d="M9.6 20.4v-6h4.8v6"/>`],
    zap: ["闪电", `<path d="M13.2 3.4L5.4 13.4h5.3L9.9 20.6l8-10.4h-5.4z"/>`],
    scroll: ["横滚", `<rect x="3" y="7" width="18" height="10" rx="2.2"/><path d="M7.4 12h9.2M9.8 9.8L7.4 12l2.4 2.2M14.2 9.8L16.6 12l-2.4 2.2"/>`],
    settings: ["滑杆", `<path d="M4 7.2h9.4M17.4 7.2H20M4 16.8h2.6M10.6 16.8H20"/><circle cx="15.4" cy="7.2" r="2.2"/><circle cx="8.6" cy="16.8" r="2.2"/>`],
    minimize: ["压缩", `<path d="M9.4 4.2v5.2H4.2M14.6 19.8v-5.2h5.2M9.4 9.4L4.2 4.2M14.6 14.6l5.2 5.2"/>`],
    bookOpen: ["书本", `<path d="M12 6.4C10.4 5 8 4.4 4.4 4.6v13.8c3.6-.2 6 .4 7.6 1.8 1.6-1.4 4-2 7.6-1.8V4.6c-3.6-.2-6 .4-7.6 1.8z"/><path d="M12 6.4v13.8"/>`],
    sparkles: ["星芒", `<path d="M10.4 3.6l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4L4.4 9.6l4.4-1.6z"/><path d="M18.2 14.2l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z"/>`],
    calendar: ["日历", `<rect x="3.6" y="5.2" width="16.8" height="15" rx="2.4"/><path d="M3.6 10h16.8M8.2 3.4v3.6M15.8 3.4v3.6"/><circle cx="8.4" cy="14" r=".9" fill="currentColor" stroke="none"/><circle cx="12" cy="14" r=".9" fill="currentColor" stroke="none"/>`],
    checkSquare: ["勾选", `<rect x="3.8" y="3.8" width="16.4" height="16.4" rx="3.2"/><path d="M8.2 12.2l2.6 2.6 5.2-5.4"/>`],
    fileText: ["文档", `<path d="M6.4 3.8h7.2l4 4v12.4H6.4z"/><path d="M13.6 3.8v4h4M9.2 12.2h5.6M9.2 15.8h5.6"/>`],
    bot: ["机器人", `<rect x="4" y="8" width="16" height="11.2" rx="3"/><path d="M12 8V5.2M9.8 5.2h4.4"/><circle cx="9.2" cy="13.2" r="1" fill="currentColor" stroke="none"/><circle cx="14.8" cy="13.2" r="1" fill="currentColor" stroke="none"/><path d="M9.8 16.4h4.4"/>`],
    chart: ["图表", `<path d="M4.4 19.6h15.2M4.4 19.6V4.4"/><path d="M8 16v-4.4M12.2 16V8.2M16.4 16V6"/>`],
    clock: ["时钟", `<circle cx="12" cy="12" r="8.4"/><path d="M12 7.4V12l3.2 2"/>`],
    code: ["代码", `<path d="M8.4 7.6L4 12l4.4 4.4M15.6 7.6L20 12l-4.4 4.4M13.4 5.2l-2.8 13.6"/>`],
    database: ["数据库", `<ellipse cx="12" cy="6" rx="7.6" ry="3.1"/><path d="M4.4 6v6c0 1.7 3.4 3.1 7.6 3.1s7.6-1.4 7.6-3.1V6M4.4 12v6c0 1.7 3.4 3.1 7.6 3.1s7.6-1.4 7.6-3.1v-6"/>`],
    folder: ["文件夹", `<path d="M3.4 7.4A2.2 2.2 0 0 1 5.6 5.2h3.8l2 2.2h7a2.2 2.2 0 0 1 2.2 2.2v7.2a2.2 2.2 0 0 1-2.2 2.2H5.6a2.2 2.2 0 0 1-2.2-2.2z"/>`],
    music: ["音符", `<path d="M9.4 17.6V5.8l9-2v11.6"/><circle cx="6.8" cy="17.8" r="2.6"/><circle cx="15.8" cy="15.4" r="2.6"/>`],
    video: ["视频", `<rect x="3" y="6" width="12.6" height="12" rx="2.6"/><path d="M15.6 10.4l5-3v9.2l-5-3z"/>`],
    book: ["笔记本", `<path d="M5.4 4.4h9.8a1.8 1.8 0 0 1 1.8 1.8v13.4H7.2a1.8 1.8 0 0 1-1.8-1.8z"/><path d="M5.4 15.8a1.8 1.8 0 0 1 1.8-1.8H17"/>`],
    tag: ["标签", `<path d="M3.8 11.2V5.2a1.4 1.4 0 0 1 1.4-1.4h6l9.4 9.4a1.6 1.6 0 0 1 0 2.2l-6.6 6.6a1.6 1.6 0 0 1-2.2 0z"/><circle cx="8.1" cy="8.1" r="1.2" fill="currentColor" stroke="none"/>`],
    link: ["链接", `<path d="M10.2 13.8a3.8 3.8 0 0 0 5.4 0l3-3a3.8 3.8 0 0 0-5.4-5.4l-1.4 1.4"/><path d="M13.8 10.2a3.8 3.8 0 0 0-5.4 0l-3 3a3.8 3.8 0 0 0 5.4 5.4l1.4-1.4"/>`],
    bell: ["铃铛", `<path d="M6 16.6V11a6 6 0 0 1 12 0v5.6l1.6 2H4.4z"/><path d="M10 19.9a2.2 2.2 0 0 0 4 0"/>`],
    eye: ["眼睛", `<path d="M2.8 12S6 5.8 12 5.8 21.2 12 21.2 12 18 18.2 12 18.2 2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.8"/>`],
    star: ["星星", `<path d="M12 3.6l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 17l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z"/>`],
    flag: ["旗帜", `<path d="M5.6 20.4V4M5.6 4.8h12.2l-2.6 3.8 2.6 3.8H5.6"/>`],
    pin: ["图钉", `<path d="M9 3.8h6M10.2 3.8v5.4l-3 3.2h9.6l-3-3.2V3.8M12 12.4v7.8"/>`],
    map: ["地图", `<path d="M3.4 6.4l5.4-2 6.4 2 5.4-2v13.2l-5.4 2-6.4-2-5.4 2z"/><path d="M8.8 4.4v13.2M15.2 6.4v13.2"/>`],
    rocket: ["火箭", `<path d="M12 3.4c2.8 1.8 4.2 4.6 4.2 8l-2 3.4H9.8l-2-3.4c0-3.4 1.4-6.2 4.2-8z"/><circle cx="12" cy="9.4" r="1.6"/><path d="M9.8 14.8L7.4 17v3l2.6-1.6M14.2 14.8l2.4 2.2v3l-2.6-1.6M12 17.8v2.8"/>`],
    sun: ["太阳", `<circle cx="12" cy="12" r="4"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"/>`],
    languages: ["翻译", `<path d="M4 6h9M8.5 4v2M6.2 6c.6 3.2 2.6 6 5.2 7.8M10.6 6c-.6 3.6-2.8 6.8-6 8.6"/><path d="M12.6 20l4-9.6L20.6 20M14.2 16.6h4.8"/>`],
    lock: ["锁", `<rect x="4.6" y="10.4" width="14.8" height="10" rx="2.4"/><path d="M8 10.4V7.8a4 4 0 0 1 8 0v2.6"/><circle cx="12" cy="15.4" r="1.2" fill="currentColor" stroke="none"/>`],
    heart: ["爱心", `<path d="M12 20.2s-7.2-4.3-7.2-9.2A4.2 4.2 0 0 1 12 8.2a4.2 4.2 0 0 1 7.2 2.8c0 4.9-7.2 9.2-7.2 9.2z"/>`],
    globe: ["地球", `<circle cx="12" cy="12" r="8.4"/><path d="M3.6 12h16.8M12 3.6c2.4 2.4 3.6 5.2 3.6 8.4s-1.2 6-3.6 8.4c-2.4-2.4-3.6-5.2-3.6-8.4s1.2-6 3.6-8.4z"/>`],
    terminal: ["终端", `<rect x="3.2" y="4.6" width="17.6" height="14.8" rx="2.6"/><path d="M7 9.4l3 2.8-3 2.8M12.6 15h4.4"/>`],
    camera: ["相机", `<path d="M4 8.2a2 2 0 0 1 2-2h2l1.2-2h5.6L16 6.2h2a2 2 0 0 1 2 2v9.2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="12.6" r="3.4"/>`],
    user: ["用户", `<circle cx="12" cy="8.2" r="3.8"/><path d="M4.8 20a7.2 7.2 0 0 1 14.4 0"/>`],
    grid: ["网格", `<rect x="3.8" y="3.8" width="7" height="7" rx="1.8"/><rect x="13.2" y="3.8" width="7" height="7" rx="1.8"/><rect x="3.8" y="13.2" width="7" height="7" rx="1.8"/><rect x="13.2" y="13.2" width="7" height="7" rx="1.8"/>`],
    filter: ["筛选", `<path d="M4 5.4h16l-6.2 7.2v5.8l-3.6 1.8v-7.6z"/>`],
    cloud: ["云朵", `<path d="M7.4 18.6a4.2 4.2 0 0 1-.6-8.4 5.6 5.6 0 0 1 10.8 1.2 3.6 3.6 0 0 1-.4 7.2z"/>`],
    cloudCheck: ["云同步", `<path d="M17 15l-5.5 5.5L9 18"/><path d="M5.5 16.1A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 3.5 7.3"/>`],
    cloudError: ["同步失败", `<path d="M12 12v4.2"/><circle cx="12" cy="20" r="1.05" fill="currentColor" stroke="none"/><path d="M8.1 17A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 0 9h-1.7"/>`],
    cloudOff: ["同步关闭", `<path d="M10.9 5.3A7 7 0 0 1 15.7 10h1.8a4.5 4.5 0 0 1 4.2 6.1"/><path d="M18.8 18.8A4.5 4.5 0 0 1 17.5 19H9A7 7 0 0 1 5.8 5.8"/><path d="M2.8 2.8l18.4 18.4"/>`],
    leaf: ["叶子", `<path d="M5 19c0-8 5.4-13.4 14-14 .6 8.4-4.8 14-13 14z"/><path d="M5 19c3-4 6.4-7 11-9.4"/>`],
    arrowLeft: ["左箭头", `<path d="M20 12H4.4"/><path d="M10 5.8L4.4 12l5.6 6.2"/>`],
    arrowRight: ["右箭头", `<path d="M4 12h15.6"/><path d="M14 5.8l5.6 6.2-5.6 6.2"/>`],
    more: ["更多", `<circle cx="5" cy="12" r="1.35" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.35" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.35" fill="currentColor" stroke="none"/>`],
    moon: ["月亮", `<path d="M20.2 14.8A8.6 8.6 0 1 1 9.4 4.2a6.8 6.8 0 0 0 10.8 10.6z"/>`],
    monitor: ["显示器", `<rect x="3" y="4.4" width="18" height="12.6" rx="2.2"/><path d="M8.4 20.4h7.2M12 17v3.4"/>`],
    puzzle: ["拼图", `<path d="M9.4 4.2h5.2v1.9a1.9 1.9 0 1 0 3.8 0V4.2h1.2a1.8 1.8 0 0 1 1.8 1.8v4.4h-1.9a1.9 1.9 0 1 0 0 3.8h1.9v4.4a1.8 1.8 0 0 1-1.8 1.8h-4.4v-1.9a1.9 1.9 0 1 0-3.8 0v1.9H6.2a1.8 1.8 0 0 1-1.8-1.8v-4.4h1.9a1.9 1.9 0 1 0 0-3.8H4.4V6a1.8 1.8 0 0 1 1.8-1.8h3.2z"/>`],
    logout: ["退出", `<path d="M9.6 4.4H6.2a1.8 1.8 0 0 0-1.8 1.8v11.6a1.8 1.8 0 0 0 1.8 1.8h3.4"/><path d="M14.4 8l4 4-4 4M18.4 12H9.2"/>`],
    graph: ["关系图", `<circle cx="6" cy="6.4" r="2.4"/><circle cx="18" cy="6.4" r="2.4"/><circle cx="12" cy="18" r="2.4"/><path d="M8.1 7.6l2.8 8.2M15.9 7.6l-2.8 8.2M8.4 6.4h7.2"/>`],
    mail: ["邮件", `<rect x="3" y="5.4" width="18" height="13.2" rx="2.4"/><path d="M3.8 7.6L12 13.6l8.2-6"/>`],
    message: ["消息", `<path d="M4 5.8A2.2 2.2 0 0 1 6.2 3.6h11.6A2.2 2.2 0 0 1 20 5.8v7.6a2.2 2.2 0 0 1-2.2 2.2H10l-4.4 3.2v-3.4A2.2 2.2 0 0 1 4 13.4z"/><path d="M8.4 8h7.2M8.4 11.2h4.6"/>`],
    users: ["成员", `<circle cx="9" cy="8.6" r="3.3"/><path d="M3 19.6c0-3.2 2.7-5.6 6-5.6s6 2.4 6 5.6"/><circle cx="16.9" cy="9.6" r="2.5"/><path d="M16.6 14.2c2.7 0 4.8 2 4.8 5"/>`],
    download: ["下载", `<path d="M12 3.6v11.2M7.6 10.6L12 15l4.4-4.4"/><path d="M4.4 16.4v2.2a2.2 2.2 0 0 0 2.2 2.2h10.8a2.2 2.2 0 0 0 2.2-2.2v-2.2"/>`],
    upload: ["上传", `<path d="M12 15.2V4M7.6 8.4L12 4l4.4 4.4"/><path d="M4.4 16.4v2.2a2.2 2.2 0 0 0 2.2 2.2h10.8a2.2 2.2 0 0 0 2.2-2.2v-2.2"/>`],
    trash: ["删除", `<path d="M4.4 6.6h15.2M9.4 6.6V4.8a1.6 1.6 0 0 1 1.6-1.6h2a1.6 1.6 0 0 1 1.6 1.6v1.8"/><path d="M6.6 6.6l.9 12.2a2 2 0 0 0 2 1.8h5a2 2 0 0 0 2-1.8l.9-12.2"/><path d="M10.2 10.6v6.2M13.8 10.6v6.2"/>`],
    edit: ["编辑", `<path d="M4 20l1.1-4.4L16.2 4.5a2 2 0 0 1 2.8 0l.5.5a2 2 0 0 1 0 2.8L8.4 18.9z"/><path d="M14.6 6.1l3.3 3.3"/>`],
    plus: ["添加", `<circle cx="12" cy="12" r="8.8"/><path d="M12 8.2v7.6M8.2 12h7.6"/>`],
    close: ["关闭", `<circle cx="12" cy="12" r="8.8"/><path d="M8.8 8.8l6.4 6.4M15.2 8.8l-6.4 6.4"/>`],
    info: ["信息", `<circle cx="12" cy="12" r="8.8"/><path d="M12 10.8v5.6"/><circle cx="12" cy="8" r="1.15" fill="currentColor" stroke="none"/>`],
    alert: ["警告", `<path d="M10.4 4.8a1.9 1.9 0 0 1 3.2 0l7.4 12.6a1.9 1.9 0 0 1-1.6 2.8H4.6a1.9 1.9 0 0 1-1.6-2.8z"/><path d="M12 9.4v4.2"/><circle cx="12" cy="16.4" r="1.1" fill="currentColor" stroke="none"/>`],
    wifi: ["网络", `<path d="M3.2 9.2a13.2 13.2 0 0 1 17.6 0"/><path d="M6.2 12.4a8.6 8.6 0 0 1 11.6 0"/><path d="M9.2 15.6a4.2 4.2 0 0 1 5.6 0"/><circle cx="12" cy="18.6" r="1.2" fill="currentColor" stroke="none"/>`],
    battery: ["电量", `<rect x="3" y="7.6" width="16.4" height="8.8" rx="2.4"/><path d="M21.2 10.4v3.2"/><rect x="5.8" y="10.2" width="6.2" height="3.6" rx="1.2" fill="currentColor" stroke="none"/>`],
    cart: ["购物车", `<circle cx="9.2" cy="19.4" r="1.5"/><circle cx="17.4" cy="19.4" r="1.5"/><path d="M2.6 4.2h2.3l2.3 11.2a1.8 1.8 0 0 0 1.8 1.5h8.5a1.8 1.8 0 0 0 1.8-1.5L21 7.6H6.3"/>`],
    card: ["卡片", `<rect x="2.8" y="5.4" width="18.4" height="13.2" rx="2.6"/><path d="M2.8 9.6h18.4"/><path d="M6.4 15h3.8"/>`],
    gift: ["礼物", `<rect x="3.4" y="8.4" width="17.2" height="4.4" rx="1.5"/><path d="M5 12.8h14v5.8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M12 8.4v12.2"/><path d="M12 8.4C10.7 5.2 8.8 4.2 7.2 5.3S7.2 8.4 12 8.4zM12 8.4c1.3-3.2 3.2-4.2 4.8-3.1s0 3.1-4.8 3.1z"/>`],
    clipboard: ["剪贴板", `<rect x="5" y="4.6" width="14" height="16.6" rx="2.6"/><rect x="8.6" y="3" width="6.8" height="3.6" rx="1.5"/><path d="M8.8 11.4h6.4M8.8 15.2h4.2"/>`],
    refresh: ["刷新", `<path d="M20 5.2v4.8h-4.8"/><path d="M19.2 10A8 8 0 1 0 20 14.4"/>`],
    share: ["分享", `<circle cx="18" cy="5.4" r="2.8"/><circle cx="6" cy="12" r="2.8"/><circle cx="18" cy="18.6" r="2.8"/><path d="M8.6 10.6l6.8-3.7M8.6 13.4l6.8 3.7"/>`],
    compass: ["指南针", `<circle cx="12" cy="12" r="8.8"/><path d="M15.7 8.3l-2.2 5.2-5.2 2.2 2.2-5.2z"/>`],
};
/* ------------------------------------------------------------------ *
 * 另一套图形素材：面性实心（Solid）图标集
 * 每项：b = 实心主体（currentColor 填充），c = 镂空细节（mask 中挖空），r = 镂空后补回的实心（如瞳孔）
 * 风格参考圆润饱满的实心系统图标：块面 + 圆角 + 负形镂空线条
 * ------------------------------------------------------------------ */
const SOLID_ICONS = {
    cube: {
        b: `<path d="M12 2.8l8.2 4.7v9L12 21.2 3.8 16.5v-9z"/>`,
        c: `<path d="M3.8 7.5L12 12l8.2-4.5M12 12v9.2" stroke-width="2"/>`
    },
    briefcase: {
        b: `<rect x="2.6" y="6.8" width="18.8" height="13" rx="3.2"/><path d="M7.6 7V5.9A2.4 2.4 0 0 1 10 3.5h4a2.4 2.4 0 0 1 2.4 2.4V7h-2.4V6.3a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5V7z"/>`,
        c: `<path d="M4.2 13.2h15.6"/>`
    },
    gallery: {
        b: `<rect x="7.8" y="3.2" width="12.8" height="11.4" rx="2.6"/><rect x="3.2" y="8.6" width="14.2" height="12" rx="2.8"/>`,
        c: `<circle cx="7.2" cy="12.2" r="1.25" style="fill:#000;stroke:none"/><path d="M4.8 18.6l3.4-3 2.4 2.1 2.2-1.9 3.4 2.8" stroke-width="1.9"/>`
    },
    image: {
        b: `<rect x="2.8" y="4.2" width="18.4" height="15.6" rx="3.4"/>`,
        c: `<circle cx="8.2" cy="9.4" r="1.7" style="fill:#000;stroke:none"/><path d="M5.4 17.2l4.4-4.2 3.2 2.9 2.8-2.4 3.8 3.6" stroke-width="2"/>`
    },
    search: {
        b: `<circle cx="10.6" cy="10.6" r="6.6"/><path d="M15.4 15.4l5 5" fill="none" stroke="currentColor" stroke-width="2.9" stroke-linecap="round"/>`,
        c: `<circle cx="10.6" cy="10.6" r="3.3" style="fill:#000;stroke:none"/>`
    },
    type: {
        b: `<rect x="4.2" y="4.2" width="15.6" height="3.4" rx="1.7"/><rect x="10.4" y="6.4" width="3.2" height="13.6" rx="1.6"/>`
    },
    bookmark: {
        b: `<path d="M6.2 5.2A2.2 2.2 0 0 1 8.4 3h7.2a2.2 2.2 0 0 1 2.2 2.2V21l-5.8-4.1L6.2 21z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`
    },
    cursor: {
        b: `<path d="M5 3.2l14.4 6.7-6.2 2 3.1 6.2-2.9 1.4-3.1-6.2-4.7 4.4z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`
    },
    layers: {
        b: `<path d="M12 3l9.4 4.8L12 12.6 2.6 7.8z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M2.8 12.1L12 16.9l9.2-4.8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.8 16.3L12 21.1l9.2-4.8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`
    },
    target: {
        b: `<circle cx="12" cy="12" r="8.6"/>`,
        c: `<circle cx="12" cy="12" r="4.6" stroke-width="2"/>`
    },
    list: {
        b: `<circle cx="4.9" cy="6.4" r="2"/><circle cx="4.9" cy="12" r="2"/><circle cx="4.9" cy="17.6" r="2"/><rect x="8.6" y="5.1" width="11.8" height="2.6" rx="1.3"/><rect x="8.6" y="10.7" width="11.8" height="2.6" rx="1.3"/><rect x="8.6" y="16.3" width="11.8" height="2.6" rx="1.3"/>`
    },
    palette: {
        b: `<path d="M12 3.2a8.8 8.8 0 1 0 0 17.6c1.6 0 2.6-1.1 2.6-2.4 0-.7-.3-1.2-.3-1.8 0-.9.7-1.6 1.8-1.6h1.9a3.4 3.4 0 0 0 3.4-3.4c0-4.6-4.2-8.4-9.4-8.4z"/>`,
        c: `<circle cx="7.6" cy="11.6" r="1.4" style="fill:#000;stroke:none"/><circle cx="10.2" cy="7.6" r="1.4" style="fill:#000;stroke:none"/><circle cx="14.8" cy="7.8" r="1.4" style="fill:#000;stroke:none"/><circle cx="16.9" cy="16.7" r="1.5" style="fill:#000;stroke:none"/>`
    },
    graduation: {
        b: `<path d="M2.4 9.2L12 4.4l9.6 4.8L12 14z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M6.4 11.6l5.6 2.9 5.6-2.9v4.2c0 1.7-2.5 3-5.6 3s-5.6-1.3-5.6-3z"/><path d="M20.6 9.8v5.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`
    },
    shapes: {
        b: `<rect x="3" y="12.8" width="8.2" height="8.2" rx="2"/><circle cx="16.8" cy="16.8" r="4.2"/><path d="M11.8 3.2l4.9 7.6H6.9z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`
    },
    pencil: {
        b: `<path d="M4.2 19.8l1.1-4.6L15.8 4.6a2.2 2.2 0 0 1 3.1 0l.5.5a2.2 2.2 0 0 1 0 3.1L9.8 18.7z"/>`,
        c: `<path d="M13.6 6.4l4 4M7.4 15.4l2.6 2.6" stroke-width="1.9"/>`
    },
    import: {
        b: `<path d="M12 3a1.5 1.5 0 0 1 1.5 1.5v5.6l2-2 2 2-5.5 5.5-5.5-5.5 2-2 2 2V4.5A1.5 1.5 0 0 1 12 3z"/><path d="M4.2 15.4v2.2a2.6 2.6 0 0 0 2.6 2.6h10.4a2.6 2.6 0 0 0 2.6-2.6v-2.2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>`
    },
    note: {
        b: `<rect x="4.8" y="3.2" width="14.4" height="17.6" rx="3"/>`,
        c: `<path d="M8.4 8.4h7.2M8.4 12.2h7.2M8.4 16h4.4" stroke-width="2.1"/>`
    },
    archive: {
        b: `<rect x="3" y="4" width="18" height="4.8" rx="1.8"/><path d="M4.6 10.2h14.8v7.8a2.4 2.4 0 0 1-2.4 2.4H7a2.4 2.4 0 0 1-2.4-2.4z"/>`,
        c: `<path d="M9.6 13.6h4.8" stroke-width="2.2"/>`
    },
    send: {
        b: `<path d="M21.2 2.9L2.8 10.2l6.6 2.6 2.6 6.6z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`,
        c: `<path d="M20.4 3.6L9.6 12.8" stroke-width="2"/>`
    },
    appWindow: {
        b: `<rect x="2.6" y="4.2" width="18.8" height="15.6" rx="3.4"/>`,
        c: `<path d="M2.6 9.2h18.8"/><circle cx="6.4" cy="6.9" r="1.05" style="fill:#000;stroke:none"/><circle cx="9.4" cy="6.9" r="1.05" style="fill:#000;stroke:none"/>`
    },
    home: {
        b: `<path d="M12 2.7l8.8 7.2v9.3a2.3 2.3 0 0 1-2.3 2.3H5.5a2.3 2.3 0 0 1-2.3-2.3v-9.3z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`,
        c: `<path d="M9.4 22.6V14.6a1.2 1.2 0 0 1 1.2-1.2h2.8a1.2 1.2 0 0 1 1.2 1.2v8z" style="fill:#000;stroke:none"/>`
    },
    zap: {
        b: `<path d="M13.6 2.4L4.8 13h5.3l-1.5 8.6L19.2 10.8h-5.6z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`
    },
    scroll: {
        b: `<rect x="2.6" y="6.4" width="18.8" height="11.2" rx="3.2"/>`,
        c: `<path d="M7 12h9.6M9.4 9.5L6.9 12l2.5 2.5M14.8 9.5l2.5 2.5-2.5 2.5" stroke-width="1.9"/>`
    },
    settings: {
        b: `<path d="M4.2 7.2h16M4.2 16.8h16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="15.4" cy="7.2" r="3.1"/><circle cx="8.6" cy="16.8" r="3.1"/>`,
        c: `<circle cx="15.4" cy="7.2" r="1.1" style="fill:#000;stroke:none"/><circle cx="8.6" cy="16.8" r="1.1" style="fill:#000;stroke:none"/>`
    },
    minimize: {
        b: `<path d="M10.6 4.6v6H4.6z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M13.4 19.4v-6h6z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M4.8 4.8l5.2 5.2M19.2 19.2L14 14" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>`
    },
    bookOpen: {
        b: `<path d="M2.8 4.9c3.6-.4 6.4.2 8.2 1.7v14.2c-1.8-1.5-4.6-2.1-8.2-1.7z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M21.2 4.9c-3.6-.4-6.4.2-8.2 1.7v14.2c1.8-1.5 4.6-2.1 8.2-1.7z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`,
        c: `<path d="M5.8 9.4h2.8M5.8 12.6h2.8M15.4 9.4h2.8M15.4 12.6h2.8" stroke-width="1.7"/>`
    },
    sparkles: {
        b: `<path d="M10 2.8l1.9 5 5 1.9-5 1.9-1.9 5-1.9-5-5-1.9 5-1.9z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M18 13.6l1.05 2.75 2.75 1.05-2.75 1.05L18 21.2l-1.05-2.75L14.2 17.4l2.75-1.05z" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/>`
    },
    calendar: {
        b: `<rect x="7" y="2.6" width="2.6" height="4.4" rx="1.3"/><rect x="14.4" y="2.6" width="2.6" height="4.4" rx="1.3"/><rect x="2.8" y="4.8" width="18.4" height="16.2" rx="3.2"/>`,
        c: `<path d="M2.8 9.6h18.4"/><circle cx="7.4" cy="13.6" r="1.05" style="fill:#000;stroke:none"/><circle cx="12" cy="13.6" r="1.05" style="fill:#000;stroke:none"/><circle cx="16.6" cy="13.6" r="1.05" style="fill:#000;stroke:none"/><circle cx="7.4" cy="17.6" r="1.05" style="fill:#000;stroke:none"/><circle cx="12" cy="17.6" r="1.05" style="fill:#000;stroke:none"/>`
    },
    checkSquare: {
        b: `<rect x="2.8" y="2.8" width="18.4" height="18.4" rx="5"/>`,
        c: `<path d="M7.6 12.2l3 3 5.8-6.2" stroke-width="2.6"/>`
    },
    fileText: {
        b: `<rect x="5" y="3" width="14" height="18" rx="2.6"/>`,
        c: `<path d="M13.6 3.2v3.4a1.8 1.8 0 0 0 1.8 1.8h3.4M8.8 12.8h6.4M8.8 16.4h4.2" stroke-width="2"/>`
    },
    bot: {
        b: `<rect x="1.4" y="11.4" width="2.8" height="4.4" rx="1.4"/><rect x="19.8" y="11.4" width="2.8" height="4.4" rx="1.4"/><rect x="3.2" y="7.6" width="17.6" height="12.8" rx="3.6"/><path d="M12 7.4V5.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="4.2" r="2"/>`,
        c: `<circle cx="8.8" cy="13.2" r="1.5" style="fill:#000;stroke:none"/><circle cx="15.2" cy="13.2" r="1.5" style="fill:#000;stroke:none"/><path d="M9.4 16.8h5.2" stroke-width="1.9"/>`
    },
    chart: {
        b: `<path d="M4.4 4.6v12.4h15.2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="7.2" y="12.6" width="3.1" height="4.4" rx="1.4"/><rect x="11.2" y="9.4" width="3.1" height="7.6" rx="1.4"/><rect x="15.2" y="6.6" width="3.1" height="10.4" rx="1.4"/>`
    },
    clock: {
        b: `<circle cx="12" cy="12" r="8.8"/>`,
        c: `<path d="M12 6.8V12l3.4 2.1" stroke-width="2.4"/>`
    },
    code: {
        b: `<path d="M8.6 7.4L3.8 12l4.8 4.6M15.4 7.4L20.2 12l-4.8 4.6M13.6 5.2l-3.2 13.6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`
    },
    database: {
        b: `<ellipse cx="12" cy="6" rx="7.8" ry="3.2"/><rect x="4.2" y="6" width="15.6" height="12"/><ellipse cx="12" cy="18" rx="7.8" ry="3.2"/>`,
        c: `<path d="M4.4 10c0 1.6 3.4 2.9 7.6 2.9s7.6-1.3 7.6-2.9M4.4 14.6c0 1.6 3.4 2.9 7.6 2.9s7.6-1.3 7.6-2.9" stroke-width="1.9"/>`
    },
    folder: {
        b: `<path d="M2.8 7.2A2.8 2.8 0 0 1 5.6 4.4h4.1c.8 0 1.5.3 2 .9l1.3 1.3h5.4a2.8 2.8 0 0 1 2.8 2.8v7.8a2.8 2.8 0 0 1-2.8 2.8H5.6a2.8 2.8 0 0 1-2.8-2.8z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`,
        c: `<path d="M2.8 9.8h18.4"/>`
    },
    music: {
        b: `<path d="M9.4 17.6V5.8l9.2-2.1v11.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.8" cy="17.8" r="3.1"/><circle cx="15.8" cy="15.2" r="3.1"/>`
    },
    video: {
        b: `<rect x="2.6" y="5.8" width="12.8" height="12.4" rx="3"/><path d="M16.4 10.2l4.4-2.6a.9.9 0 0 1 1.3.8v7.2a.9.9 0 0 1-1.3.8l-4.4-2.6z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`
    },
    book: {
        b: `<rect x="4.2" y="3.4" width="15.8" height="17.2" rx="2.8"/>`,
        c: `<path d="M8.6 3.4v17.2M12 8.4h5M12 12.4h4" stroke-width="1.9"/>`
    },
    tag: {
        b: `<path d="M3.2 10.4V5.4a2.2 2.2 0 0 1 2.2-2.2h5c.6 0 1.1.2 1.5.6l8.3 8.3a2.2 2.2 0 0 1 0 3.1l-6.6 6.6a2.2 2.2 0 0 1-3.1 0l-8.3-8.3a2.2 2.2 0 0 1-.6-1.5z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`,
        c: `<circle cx="8.2" cy="8.2" r="1.6" style="fill:#000;stroke:none"/>`
    },
    link: {
        b: `<path d="M10.4 13.6a3.8 3.8 0 0 0 5.4 0l3-3a3.8 3.8 0 0 0-5.4-5.4l-1.2 1.2M13.6 10.4a3.8 3.8 0 0 0-5.4 0l-3 3a3.8 3.8 0 0 0 5.4 5.4l1.2-1.2" fill="none" stroke="currentColor" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round"/>`
    },
    bell: {
        b: `<path d="M12 2.6a6.2 6.2 0 0 0-6.2 6.2v4.4l-1.6 2.1a1.1 1.1 0 0 0 .9 1.8h13.8a1.1 1.1 0 0 0 .9-1.8l-1.6-2.1V8.8A6.2 6.2 0 0 0 12 2.6z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M9.6 19.6a2.5 2.5 0 0 0 4.8 0z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`
    },
    eye: {
        b: `<path d="M12 5.2C6 5.2 2.6 12 2.6 12S6 18.8 12 18.8 21.4 12 21.4 12 18 5.2 12 5.2z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`,
        c: `<circle cx="12" cy="12" r="4.1" style="fill:#000;stroke:none"/>`,
        r: `<circle cx="12" cy="12" r="2.1"/>`
    },
    star: {
        b: `<path d="M12 3.2l2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17.1 6.6 20l1-6.1L3.2 9.6l6.1-.9z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`
    },
    flag: {
        b: `<path d="M5.8 20.6V3.6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M7.4 4.4h11.8l-2.6 3.9 2.6 3.9H7.4z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`
    },
    pin: {
        b: `<rect x="8.2" y="2.4" width="7.6" height="2.8" rx="1.4"/><path d="M9.8 4.4h4.4v5l3.2 3.6H6.6l3.2-3.6z"/><path d="M12 13.2v7.8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`
    },
    map: {
        b: `<path d="M3.4 5.6l5.4-2 6.4 2 5.4-2v14l-5.4 2-6.4-2-5.4 2z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`,
        c: `<path d="M8.8 3.9v13.6M15.2 5.9v13.6" stroke-width="1.9"/>`
    },
    rocket: {
        b: `<path d="M12 2.4c3 1.9 4.6 5 4.6 8.8l-1.8 3.4H9.2l-1.8-3.4c0-3.8 1.6-6.9 4.6-8.8z"/><path d="M9.2 14.4L6.2 16.8v3.6l3-1.8z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M14.8 14.4l3 2.4v3.6l-3-1.8z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M10.6 19.6h2.8l-1.4 2.4z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`,
        c: `<circle cx="12" cy="9.2" r="1.9" style="fill:#000;stroke:none"/>`
    },
    sun: {
        b: `<circle cx="12" cy="12" r="4.4"/><path d="M12 3.2v1.8M12 19v1.8M3.2 12H5M19 12h1.8M5.8 5.8l1.3 1.3M16.9 16.9l1.3 1.3M18.2 5.8l-1.3 1.3M7.1 16.9l-1.3 1.3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>`
    },
    languages: {
        b: `<path d="M4.2 5.8h9M8.6 3.6v2.2M6 6c.6 3.4 2.7 6.3 5.4 8.1M10.8 6c-.6 3.8-2.9 7.1-6.3 9M12.6 20l4.2-10 4.2 10M14.2 16.6h5.2" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`
    },
    lock: {
        b: `<rect x="3.8" y="10" width="16.4" height="10.8" rx="3.4"/><path d="M7.6 10.4V7.6a4.4 4.4 0 0 1 8.8 0v2.8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`,
        c: `<circle cx="12" cy="14.6" r="1.6" style="fill:#000;stroke:none"/><rect x="11" y="14.6" width="2" height="3.4" rx="1" style="fill:#000;stroke:none"/>`
    },
    heart: {
        b: `<path d="M12 20.4S3.8 16 3.8 10.6A4.8 4.8 0 0 1 12 7.6a4.8 4.8 0 0 1 8.2 3c0 5.4-8.2 9.8-8.2 9.8z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`
    },
    globe: {
        b: `<circle cx="12" cy="12" r="8.8"/>`,
        c: `<ellipse cx="12" cy="12" rx="3.9" ry="8.6" stroke-width="1.9"/><path d="M3.4 12h17.2" stroke-width="1.9"/>`
    },
    terminal: {
        b: `<rect x="2.6" y="4.2" width="18.8" height="15.6" rx="3.4"/>`,
        c: `<path d="M6.6 9.2l3 2.8-3 2.8M12.6 15h4.6" stroke-width="2.2"/>`
    },
    camera: {
        b: `<path d="M3 9a3 3 0 0 1 3-3h1.8l1.3-2.2h6.2L16.6 6H19a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`,
        c: `<circle cx="12" cy="12.6" r="4" style="fill:#000;stroke:none"/>`,
        r: `<circle cx="12" cy="12.6" r="2.4"/>`
    },
    user: {
        b: `<circle cx="12" cy="8.2" r="4.2"/><path d="M4.2 20.8c0-4.3 3.5-7.2 7.8-7.2s7.8 2.9 7.8 7.2z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`
    },
    grid: {
        b: `<rect x="3.4" y="3.4" width="7.2" height="7.2" rx="2"/><rect x="13.4" y="3.4" width="7.2" height="7.2" rx="2"/><rect x="3.4" y="13.4" width="7.2" height="7.2" rx="2"/><rect x="13.4" y="13.4" width="7.2" height="7.2" rx="2"/>`
    },
    filter: {
        b: `<path d="M3.8 5h16.4l-6.4 7.6v5.6l-3.6 2v-7.6z"/>`,
        c: `<path d="M6.2 5.8l5.8 6.6M17.8 5.8L12 12.4" stroke-width="1.8"/>`
    },
    cloud: {
        b: `<path d="M7.3 19.2a4.7 4.7 0 0 1-.8-9.3 6.3 6.3 0 0 1 12 1.4 4 4 0 0 1-.5 7.9z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`
    },
    cloudCheck: {
        b: `<path d="M7.3 19.2a4.7 4.7 0 0 1-.8-9.3 6.3 6.3 0 0 1 12 1.4 4 4 0 0 1-.5 7.9z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`,
        c: `<path d="M8.2 14.3l2.5 2.5 5.1-5.3" stroke-width="2.1"/>`
    },
    cloudError: {
        b: `<path d="M7.3 19.2a4.7 4.7 0 0 1-.8-9.3 6.3 6.3 0 0 1 12 1.4 4 4 0 0 1-.5 7.9z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`,
        c: `<rect x="11" y="8.4" width="2" height="5" rx="1" style="fill:#000;stroke:none"/><circle cx="12" cy="16.1" r="1.15" style="fill:#000;stroke:none"/>`
    },
    cloudOff: {
        b: `<path d="M7.3 19.2a4.7 4.7 0 0 1-.8-9.3 6.3 6.3 0 0 1 12 1.4 4 4 0 0 1-.5 7.9z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`,
        c: `<path d="M4.2 4.2l15.6 15.6" stroke-width="2.4"/>`
    },
    leaf: {
        b: `<path d="M4.6 19.4C4.6 11 10.2 5.2 19.6 4.6c.6 8.6-4.8 14.8-13.2 14.8z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`,
        c: `<path d="M6.4 18.6c2.8-4 6.2-6.9 10.8-9.2" stroke-width="2"/>`
    },
    arrowLeft: {
        b: `<rect x="3" y="10.4" width="17.4" height="3.2" rx="1.6"/><path d="M10.8 4.8l-6.6 7.2 6.6 7.2z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`
    },
    arrowRight: {
        b: `<rect x="3.6" y="10.4" width="17.4" height="3.2" rx="1.6"/><path d="M13.2 4.8l6.6 7.2-6.6 7.2z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`
    },
    more: {
        b: `<circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>`
    },
    moon: {
        b: `<path d="M20.6 14.9A8.8 8.8 0 1 1 9.3 3.9a7 7 0 0 0 11.3 11z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`
    },
    monitor: {
        b: `<rect x="2.6" y="4" width="18.8" height="13.4" rx="2.8"/><rect x="10.6" y="17" width="2.8" height="2.6"/><rect x="6.8" y="19.4" width="10.4" height="2.4" rx="1.2"/>`
    },
    puzzle: {
        b: `<path d="M9.4 4.2h5.2v1.9a1.9 1.9 0 1 0 3.8 0V4.2h1.2a1.8 1.8 0 0 1 1.8 1.8v4.4h-1.9a1.9 1.9 0 1 0 0 3.8h1.9v4.4a1.8 1.8 0 0 1-1.8 1.8h-4.4v-1.9a1.9 1.9 0 1 0-3.8 0v1.9H6.2a1.8 1.8 0 0 1-1.8-1.8v-4.4h1.9a1.9 1.9 0 1 0 0-3.8H4.4V6a1.8 1.8 0 0 1 1.8-1.8h3.2z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`
    },
    logout: {
        b: `<path d="M9.8 4.2H6.2a2.2 2.2 0 0 0-2.2 2.2v11.2a2.2 2.2 0 0 0 2.2 2.2h3.6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><rect x="10.4" y="10.4" width="7.2" height="3.2" rx="1.6"/><path d="M15.2 6.4l5.2 5.6-5.2 5.6z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`
    },
    graph: {
        b: `<circle cx="5.8" cy="6.2" r="2.8"/><circle cx="18.2" cy="6.2" r="2.8"/><circle cx="12" cy="18.2" r="2.8"/><path d="M8 7.2l2.9 8.4M16 7.2l-2.9 8.4M8.6 6.2h6.8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`
    },
    mail: {
        b: `<rect x="3" y="5.4" width="18" height="13.2" rx="3.2" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`,
        c: `<path d="M4.2 7.8L12 13.4l7.8-5.6" stroke-width="2.1"/>`
    },
    message: {
        b: `<path d="M4 5.8A2.2 2.2 0 0 1 6.2 3.6h11.6A2.2 2.2 0 0 1 20 5.8v7.6a2.2 2.2 0 0 1-2.2 2.2H10l-4.4 3.2v-3.4A2.2 2.2 0 0 1 4 13.4z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`,
        c: `<circle cx="8.4" cy="9.4" r="1.2" style="fill:#000;stroke:none"/><circle cx="12" cy="9.4" r="1.2" style="fill:#000;stroke:none"/><circle cx="15.6" cy="9.4" r="1.2" style="fill:#000;stroke:none"/>`
    },
    users: {
        b: `<circle cx="8.8" cy="8.8" r="3.6"/><path d="M2.6 20.4c0-3.5 2.8-6 6.2-6s6.2 2.5 6.2 6z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><circle cx="17" cy="9.4" r="2.7"/><path d="M16.2 14.2c2.9-.2 5.4 1.9 5.4 5.4h-3.2c0-1.9-.8-3.9-2.2-5.4z"/>`
    },
    download: {
        b: `<path d="M4.4 14.8v3.8a2.4 2.4 0 0 0 2.4 2.4h10.4a2.4 2.4 0 0 0 2.4-2.4v-3.8h-3.4v1.8H7.8v-1.8z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M10.2 3.4h3.6V9h3.2L12 15.4 7 9h3.2z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`
    },
    upload: {
        b: `<path d="M4.4 14.8v3.8a2.4 2.4 0 0 0 2.4 2.4h10.4a2.4 2.4 0 0 0 2.4-2.4v-3.8h-3.4v1.8H7.8v-1.8z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M10.2 16h3.6V10h3.2L12 3.8 7 10h3.2z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`
    },
    trash: {
        b: `<rect x="3.8" y="5.4" width="16.4" height="2.8" rx="1.4"/><path d="M9.2 5.4V4.6a1.8 1.8 0 0 1 1.8-1.8h2a1.8 1.8 0 0 1 1.8 1.8v.8h-2.2v-.6h-1.2v.6z" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/><path d="M5.8 8.6h12.4l-.9 10.8a2.2 2.2 0 0 1-2.2 2h-6.2a2.2 2.2 0 0 1-2.2-2z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`,
        c: `<path d="M10 12v6.2M14 12v6.2" stroke-width="2"/>`
    },
    edit: {
        b: `<path d="M3.4 20.6l1.3-5L15.6 4.7a2.3 2.3 0 0 1 3.2 0l.5.5a2.3 2.3 0 0 1 0 3.2L8.4 19.3z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`,
        c: `<path d="M14.2 6.4l3.4 3.4" stroke-width="2"/>`,
        r: `<path d="M5.4 18.6l.6-2.4 2 2z"/>`
    },
    plus: {
        b: `<circle cx="12" cy="12" r="9.2"/>`,
        c: `<path d="M12 8v8M8 12h8" stroke-width="2.2"/>`
    },
    close: {
        b: `<circle cx="12" cy="12" r="9.2"/>`,
        c: `<path d="M8.6 8.6l6.8 6.8M15.4 8.6l-6.8 6.8" stroke-width="2.2"/>`
    },
    info: {
        b: `<circle cx="12" cy="12" r="9.2"/>`,
        c: `<circle cx="12" cy="8" r="1.3" style="fill:#000;stroke:none"/><rect x="10.9" y="10.6" width="2.2" height="6.2" rx="1.1" style="fill:#000;stroke:none"/>`
    },
    alert: {
        b: `<path d="M10.2 4.4a2.1 2.1 0 0 1 3.6 0l7.6 13a2.1 2.1 0 0 1-1.8 3.1H3.8A2.1 2.1 0 0 1 2 17.4z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`,
        c: `<rect x="11" y="8.8" width="2" height="5.2" rx="1" style="fill:#000;stroke:none"/><circle cx="12" cy="16.3" r="1.15" style="fill:#000;stroke:none"/>`
    },
    wifi: {
        b: `<path d="M3.4 9.6a13 13 0 0 1 17.2 0" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M6.4 13a8.4 8.4 0 0 1 11.2 0" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M9.4 16.2a4 4 0 0 1 5.2 0" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="19" r="1.9"/>`
    },
    battery: {
        b: `<rect x="2.6" y="7.2" width="17" height="9.6" rx="3" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><rect x="20.2" y="10.2" width="1.8" height="3.6" rx=".9"/>`,
        c: `<rect x="5.2" y="9.6" width="11.8" height="4.8" rx="1.4" style="fill:#000;stroke:none"/>`,
        r: `<rect x="6.4" y="10.8" width="6.2" height="2.4" rx="1"/>`
    },
    cart: {
        b: `<path d="M2.4 3.4h2.8a1 1 0 0 1 1 .8l.4 2h14.2a1 1 0 0 1 .96 1.28l-1.7 6.3a2.2 2.2 0 0 1-2.1 1.62H9.2a2.2 2.2 0 0 1-2.2-1.8L5.4 5.4H2.4a1 1 0 0 1 0-2z" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/><circle cx="9.2" cy="19.4" r="1.9"/><circle cx="17.4" cy="19.4" r="1.9"/>`
    },
    card: {
        b: `<rect x="2.8" y="5.4" width="18.4" height="13.2" rx="3"/>`,
        c: `<path d="M2.8 9.4h18.4" stroke-width="2.4"/><path d="M6.4 14.6h3.6" stroke-width="2"/>`
    },
    gift: {
        b: `<path d="M4.6 12.8h14.8v5.6a2.4 2.4 0 0 1-2.4 2.4H7a2.4 2.4 0 0 1-2.4-2.4z"/><rect x="3" y="8.2" width="18" height="4.8" rx="1.8"/>`,
        c: `<path d="M12 8.2v12.6" stroke-width="2.2"/><path d="M12 9.6C10.4 5.6 8.2 4.6 6.8 5.8s.4 3.8 5.2 3.8zm0 0c1.6-4 3.8-5 5.2-3.8s-.4 3.8-5.2 3.8z" stroke-width="1.8"/>`
    },
    clipboard: {
        b: `<rect x="4.6" y="4.4" width="14.8" height="17" rx="3" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><rect x="8.2" y="2.6" width="7.6" height="4" rx="1.9" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`,
        c: `<path d="M9 11.4h6M9 15.2h4" stroke-width="2"/>`
    },
    refresh: {
        b: `<path d="M18.8 5.8A8.6 8.6 0 1 0 20.4 12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M14.6 2.8h6.4v6.4z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`
    },
    share: {
        b: `<circle cx="18" cy="5.4" r="3.3"/><circle cx="6" cy="12" r="3.3"/><circle cx="18" cy="18.6" r="3.3"/><path d="M8.6 10.5l6.8-3.7M8.6 13.5l6.8 3.7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`
    },
    compass: {
        b: `<circle cx="12" cy="12" r="9.2"/>`,
        c: `<path d="M15.8 8.2l-2.2 5.2-5.4 2.4 2.2-5.2z" style="fill:#000;stroke:none"/>`,
        r: `<path d="M15.8 8.2l-2.2 5.2-2.6-2z"/>`
    },
};

const ICON_KEYS = Object.keys(ICONS);
const DEFAULT_ICON = "cube";

/* ------------------------------------------------------------------ *
 * 第三套图形素材：双色层次（Duotone）
 * 辅形 = 面性实心素材的主体剪影，降到 30% 不透明度铺底；
 * 主形 = 线性素材的描边路径，100% 不透明度压在上面，形成深浅两层。
 * 两套原始几何同网格同造型，叠加即自动对齐，无需另画图标。
 * ------------------------------------------------------------------ */
/* ------------------------------------------------------------------ *
 * 第四套图形素材：像素风（Pixel）
 * 把线性图标按 16×16 网格重采样成 1-bit 点阵（覆盖度 ≥ 42% 记为实心像素），
 * 每项是 256 个字符（16 行 × 16 列，# 为实心、. 为空），渲染时拼成整像素路径。
 * ------------------------------------------------------------------ */
const PIXEL_ICONS = {
    cube: "......................................####..........###..###.......##......##.....###......###....#####..#####....##..####..##....##...##...##....##...##...##....##...##...##.....##..##..##.......########..........####......................................",
    briefcase: "......................................####...........##..##.......############....##........##...##..........##..##..........##..##############..##..........##..##..........##..##..........##...##........##....############..................................",
    gallery: ".....................................########.......##......##......#.###....#....#.#.###....#...##.#..##....#...##.#.######.#...##.###.##.###...##.##########...##..########.....########.........#######......................................................",
    image: "...................................##########.....############...##..........##..##.###......##..##.###......##..##.###......##..##..##...#..##..##.####.###.##..####..##..####..###........###...############.....##########...................................",
    search: "......................................##............######.........##.....#........#......##......##.......#......##.......#.......#.......#.......#......##........##...###.........#######................#................#..................................",
    type: "...................................................................##########..........##..............##..............##..............##..............##..............##.............####............####......................................................",
    bookmark: "....................................########........########........#......#........#......#........#......#........#......#........#......#........#......#........#..##..#........########........##....##........#......#....................................",
    cursor: "...................................##..............####............#..####.........#.....###.......#......###......#....####.......#..####.........#####.#.........###.####........#....###.............###.....................................................",
    layers: ".......................................##............######........###....###.....##........##.....##......##.......###..###......##..####..##.....###....###.....#..######..#....###..##..###......###..###..........####......................................",
    target: ".....................................######.........##....##.......##..##..##.....##.######.##....#..#....#..#....#.##.##.##.#....#.##.##.##.#....#..#....#..#....##.######.##.....##..##..##.......##....##.........######.....................................",
    list: "..................................................................##.#########.......................................########........########.....................................##.#########..................................................................",
    palette: ".....................................######.........##....###......##.......#.....##..#..#..##....#..........#....#..#.......#....#..........#....#.........##....##.....####......##....#..........##...#...........#####......................................",
    graduation: "......................................................####..........###..###......###......###...###........###....###....####......########.#......#..##..#.#......##....##.#.......######.....................................................................",
    shapes: ".......................................##.............###.............#.##...........#...##.........#######.........########......######.####.....#....###..##....#....##....#....#....##....#....#....###..##....######.####...................................",
    pencil: "..........................................###............##.##..........###..#.........##.####........##...##........##...##........##...##........##...##.........##..##..........#####..........#####............#............................................",
    import: ".......................................##..............##..............##..............##..............##............######...........####.............##.........##........##....##........##....##........##.....##########...................................",
    note: "...................................##########......#........#......#........#......#.######.#......#........#......#........#......#.######.#......#........#......#.####...#......#........#......#........#......##########...................................",
    archive: "..................................############....############....#..........#....############....############.....#........#......#..####..#......#........#......#........#......#........#......##......##......##########...................................",
    send: "............................................##...........#####........#######......####..####.....###...##.#.......######.##.........###..#...........##.##............###.............###..............#.......................................................",
    appWindow: "..................................................############...##.##.......##..##############..##############..##..........##..##..........##..##..........##..##..........##..##..........##...############..................................................",
    home: ".......................................##.............####...........##..##.........##....##......##........##....#..........#....#..........#....#...####...#....#...#..#...#....#...#..#...#....#...#..#...#....############..................................",
    zap: "........................................#..............##.............###............##.#............#..####........##....##.......####...#........#####.##...........####............###.............##..............##........................................",
    scroll: "..................................................................############...##..........##..##...#..#...##..##..######..##..##..######..##..##...#..#...##..##..........##...############..................................................................",
    settings: ".........................................................###......########.###..........#####............###........................................###............#####..........###.########......###.........................................................",
    minimize: "..................................#...#............#..#.............###.............###...........#####..................................................#####...........###.............###.............#..#............#...#..................................",
    bookOpen: "...................................###....###.....############....##...##...##....##...##...##....##...##...##....##...##...##....##...##...##....##...##...##....##...##...##....##...##...##....############.........##.......................................",
    sparkles: "......................................##..............##.............###...........###.###........####..####........######............##..............##...##.........##...##............######...........####.............##...................................",
    calendar: ".....................................#....#.......############....#..#....#..#....#..........#....############....#..........#....#..........#....#..#.##....#....#..........#....#..........#....#..........#....############..................................",
    checkSquare: "...................................##########.....##........##....#..........#....#..........#....#.......#..#....#......#...#....#..##.#....#....#...##.....#....#..........#....#..........#....##........##.....##########...................................",
    fileText: "....................................######..........#...###.........#...####........#....###........#......#........#.####.#........#.####.#........#......#........#.####.#........#......#........#......#........########....................................",
    bot: "......................................................####.............##..........##########.....##........##....#..........#....#...#..#...#....#..........#....#...####...#....##..####..##.....##########...................................................",
    chart: "..................................................##..............##......##......##...##.##......##...##.##......##.#.##.##......##.#.##.##......##.#.##.##......##.#.##.##......##..............###########......##########...................................",
    clock: ".....................................######.........##....##.......##......##.....##...##...##....#....##....#....#....##....#....#.....##...#....#......##..#....##........##.....##......##.......##....##.........######.....................................",
    code: "........................................................##...........#..#.#.........##..#.##.......##...#..##.....##...##...##....##...##...##.....##..#...##.......##.#..##.........#.#..#...........##........................................................",
    database: ".....................######........##########.....##........##....##........##....############....##..####..##....##........##....##........##....############....##..####..##....##........##....##........##.....##########.........####......................",
    folder: "..................................................#####...........#...#######.....#....#######....#..........#....#..........#....#..........#....#..........#....#..........#....#..........#....############..................................................",
    music: ".........................................####.........#######.........#.....#.........#.....#.........#.....#.........#.....#.........#..####.......###.##.##......####.##..#.....##.##.#####.....##.##...#........###..........................................",
    video: "...................................................#######........#########..#...##.......####...##.......##.#...##.......#..#...##.......#..#...##.......##.#...##.......####....#########..#.....#######......................................................",
    book: "...................................########........#########.......#.......#.......#.......#.......#.......#.......#.......#.......#......##.......#########.......#.......#.......#.......#.......#########........########....................................",
    tag: "..................................######..........#....##.........#.....##........#..#...##.......#.......##......#........##.....##........##.....##........##.....##.......#.......#......#........##....#..........##..#............###..............#.......",
    link: ".........................................###............#####..........##...##.........#....##.......#####..##......##.....##......##.....##......##..#####.......##....##........##...##..........#####............###.........................................",
    bell: ".....................................................######.........##....##........#......#.......##......##......##......##......##......##......##......##......##......##......##......##.....############........####.............##.......................",
    eye: "......................................................####..........########.......##......##.....##..####..##...##...#..#...##..##...#..#...##...##..####..##.....##......##.......########..........####......................................................",
    star: ".......................................##..............##.............####...........##..##.......#####..#####....##........##.....##......##.......##....##........##....##........########........###..###........#......#....................................",
    flag: "...................................##..............#########.......#......##.......#......#........#......#........##.....##.......#########.......#...............#...............#...............#...............#............................................",
    pin: ".....................................######...........####............#..#............#..#............#..#...........##..##.........########...........##..............##..............##..............##..............##.......................................",
    map: ".....................................##......#....############....##.##..##..#....#..##..##..#....#..##..##..#....#..##..##..#....#..##..##..#....#..##..##..#....#..##..##..#....#..##..##.##....############....#......##.....................................",
    rocket: ".......................................##.............####...........##..##..........######..........######..........#.##.#..........##..##..........######..........######.........##....##........########........##.##.##....................................",
    sun: ".......................................##..........#...##...#.......#......#..........####...........##..##.......##.#....#.##....##.#....#.##.......##..##...........####..........#......#.......#...##...#..........##.......................................",
    languages: ".....................................#............#######.........#######...........#.#.............###..............##...##........####..##.......##..#.####............####...........######..........#....#..........#....#..................................",
    lock: "......................................####...........##..##..........#....#..........#....#.........########.......##########.....##........##....##........##....##...##...##....##........##....##........##.....##########...................................",
    heart: "....................................................................########.......##..##..##......#........#......#........#......#........#......##......##.......#......#.........#....#...........####.............##.......................................",
    globe: ".....................................######.........########.......##.#..#.##.....##.##..##.##....#..#....#..#....############....############....#..#....#..#....##.##..##.##.....##.#..#.##.......########.........######.....................................",
    terminal: "...................................##########.....############...##..........##..##..........##..##.##.......##..##..##......##..##..##......##..##.##..####.##..##.#...####.##..##..........##...############.....##########...................................",
    camera: "......................................####..........###..###......####....####....#....##....#....#...####...#....#..##..##..#....#..#....#..#....#..##..##..#....#...####...#....#..........#....############.....##########...................................",
    user: ".......................................##............######..........#....#..........#....#..........#....#...........####...........######.........###..###.......##......##......#........#......#........#......#........#...................................",
    grid: "..................................#####..#####....#...####...#....#....##....#....#....##....#....##..####..##.....####..####......####..####.....##..####..##....#....##....#....#....##....#....#...####...#....#####..#####..................................",
    filter: "..................................................############.....##......##......##......##.......##....##.........##..##...........#..#............#..#............#..#............#..#............####............##........................................",
    cloud: "......................................................................#####.........##....##.......##......#......##.......##....##.........##...##..........##..##..........##...##........##.....##########...................................................",
    cloudCheck: ".....................##............######.........##....##.......##......##......#........####...#...........##..#............#..##...........#...#........#.##...##......##.##......##..##..........#####............###.......................................",
    cloudError: "....................####..........########.......###....##.......##......##......#........####...#...........##..#............#..##....##.....#..##....##....##...###..##...###....###....####.........................##.......................................",
    cloudOff: ".................##..............###..............###..##.........####..##.......##.###..##......##..###..####...#....###...###..#.....###...##..##.....###...#..##......###..#...##......###......###########..............###..............##.................",
    leaf: ".........................................................####..........###..#.........##....#........#...##.#.......##..##.##......##.###..#.......####...##.......###...##........##..###.........#####........................................................",
    arrowLeft: "......................................................#..............##.............##.............##..............###########.....###########.....##...............##...............##...............#.........................................................",
    arrowRight: ".........................................................#...............##...............##...............##.....###########.....###########..............##.............##.............##..............#......................................................",
    more: "..................................................................................................................##...##...##....##...##...##..................................................................................................................",
    moon: ".....................................##.............###............###............####............#.##............#.##............#..#............#..##......#....#...###..###....##...######......##......##.......########..........###.......................",
    monitor: "...................................##########.....############...##..........##..##..........##..##..........##..##..........##..##..........##..##..........##..##..........##...############.........##............######.....................................",
    puzzle: "...................................#######..##....##.....#..###...##.....####.#...##......##..#...###.......###....###.....###.......#.....##.....####......###...##....#.....#...##...####...#...##...#.##..##....#####.######.................................",
    logout: "...................................####...........#####...........##..............##.....##.......##......##......##..#######.....##..#######.....##......##......##.....##.......##..............#####............####.........................................",
    graph: "...................................##......##.....####....####....#..######..#....####....####.......##..##...........#..#............#..#............####............####............#..#............#..#............####......................................",
    mail: "..................................................############...###........###..###........###..#####....#####..##..##..##..##..##...####...##..##....##....##..##..........##..##..........##...############..................................................",
    message: "..................................############....##........##....#..........#....#..######..#....#..........#....#..####....#....#..........#....##........##.....##########......###.............##...........................................................",
    users: "....................................................####...........##..##.###......##..######......##..###..##......####.####........##...##.......######.###.....##....##..##....#......#...##..##......##..##..##......##...#.................................",
    download: ".......................................##..............##..............##..............##..............##............#.##.#..........#####............####........#....##....#....##........##....##........##.....##########.......########....................",
    upload: ".......................................##.............####...........######.........##.##.##...........##..............##..............##..............##.........#....##....#....##........##....##........##.....##########.......########....................",
    trash: ".......................##.............####...........##..##.......############......#......#........#.#..#.#........#.####.#........########........########........########........###..###........##....##.........######...........####......................",
    edit: "..........................................###............#####..........###.##.........#######........##..###........##...##........##...##........##...##.........#...##.........##..##..........#####...........###...........................................",
    plus: ".......................##...........########.......###....###.....##........##....##...##...##....#....##....#...##..######..##..##..######..##...#....##....#....##...##...##....##........##.....###....###.......########...........##.......................",
    close: ".......................##...........########.......###....###.....##........##....##.#....#.##....#...#..#...#...##....##....##..##....##....##...#...#..#...#....##.#....#.##....##........##.....###....###.......########...........##.......................",
    info: ".......................##...........########.......###....###.....##........##....##...##...##....#..........#...##....##....##..##....##....##...#....##....#....##...##...##....##........##.....###....###.......########...........##.......................",
    alert: ".......................................##.............####...........##..##..........#....#.........##.##.##........#..##..#.......##..##..##.....##...##...##....##...##...##...##....##....##..##..........##...############..................................",
    wifi: ".....................................................######........##########.....##........##....#...####...#......########.......##......##.........####...........######............................##.......................................................",
    battery: "...................................................................#########......###########....##.........###..##.####....###..##.####....###..##.........###...###########......#########....................................................................",
    cart: ".................................###.............###...............###########.....############....##........#.....##........#......#.......##......#.......##......##########.......########.......####..###.......####..###........##....#....................",
    card: "..................................................############...##..........##..##..........##..##############..##..........##..##..........##..##.###......##..##.###......##..##..........##...############..................................................",
    gift: ".....................................#....#.........########........########......############...##....##....##..##....##....##...############.....#...##...#......#...##...#......#...##...#......#...##...#......##########........######.....................",
    clipboard: "......................####..........########.......##########......#.######.#......#........#......#........#......#.######.#......#........#......#..###...#......#.####...#......#........#......#........#......##########.......########....................",
    refresh: "......................................................#####..#......##########.....##......###.....#.....#####....##..............##..............##.........#....##........##....##........##.....##......##.......###..###.........######.....................",
    share: "...........................##.............####...........##..##..........#####.....##..#######....######.........##..##..........##..##...........######...........##..#######...........#####...........##..##...........####.............##...................",
    compass: ".......................##...........########.......###....###.....##........##....##.....##.##....#....####..#...##...##.#...##..##...#.##...##...#..####....#....##.##.....##....##........##.....###....###.......########...........##......................."
};

/* ------------------------------------------------------------------ *
 * 第五套图形素材：手绘风（Hand-drawn）
 * 线性图标的路径 + 手绘抖动：SVG 滤镜 feTurbulence 位移让线条轻微走形，
 * 主笔 2.2 宽 + 副笔 1.25 宽错位复描（半透明），每个图标带一点固定小倾角，
 * 像钢笔速写的草稿线。滤镜 id 逐实例递增，避免同一图标多处出现时撞 id。
 * ------------------------------------------------------------------ */
/* ------------------------------------------------------------------ *
 * 第六套图形素材：实心手绘（Solid hand-drawn，即面板里的「实心手绘」）
 * 面性实心素材的每个部件拆开上色：主体用深色彩铅主色，局部构件（提手、镜头、
 * 高光点等）换一枚强调色，不再整枚一个色；外层套 feTurbulence 抖动滤镜走形，
 * 背后再垫一层强调色错位副影（没有可拆部件的单形图标靠这层副影带出第二色）。
 * 实心手绘在上面压一层线性墨线；无描线手绘则只有色块、没有任何勾线。
 * 色板（v1.9.1）：深一档但保持高饱和、干净通透的现代色（钴蓝 / 紫罗兰 / 洋红 / 翡翠绿 /
 * 青色 / 珊瑚红 / 亮橘 / 琥珀金），刻意避开显土的土黄、赭石、棕橘和发灰的暗色；
 * 强调色再亮半档提气，主色 + 强调色尽量冷暖撞色（紫配金、红配蓝、橘配蓝、青配橙…）。
 * ------------------------------------------------------------------ */
const HAND_DEEP = { red: "#E6334A", orange: "#F97316", green: "#0CA35F", teal: "#0AA1A8", blue: "#2B63E3", violet: "#7048E8", pink: "#E8338B", gold: "#F9AE1A" };
const HAND_ACC = { gold: "#FFBE33", teal: "#1FC0B8", coral: "#FF6B5E", red: "#FF5A52", blue: "#4C8DF6", violet: "#9068FF", green: "#22C07D", pink: "#FF5FA2", orange: "#FF8A3D" };
// 每个图标 [主色, 强调色]
const HAND_PAIR = {
 cube: ["violet", "gold"], briefcase: ["orange", "blue"], gallery: ["pink", "violet"], image: ["teal", "gold"], search: ["blue", "gold"], type: ["red", "blue"],
 bookmark: ["pink", "blue"], cursor: ["violet", "pink"], layers: ["blue", "gold"], target: ["red", "teal"], list: ["teal", "pink"], palette: ["pink", "gold"],
 graduation: ["violet", "gold"], shapes: ["teal", "orange"], pencil: ["orange", "pink"], import: ["green", "orange"], note: ["orange", "teal"], archive: ["orange", "blue"],
 send: ["blue", "gold"], appWindow: ["violet", "teal"], home: ["red", "gold"], zap: ["orange", "red"], scroll: ["teal", "orange"], settings: ["blue", "pink"],
 minimize: ["violet", "orange"], bookOpen: ["green", "gold"], sparkles: ["gold", "pink"], calendar: ["red", "blue"], checkSquare: ["green", "gold"],
 fileText: ["blue", "gold"], bot: ["teal", "gold"], chart: ["blue", "orange"], clock: ["blue", "orange"], code: ["violet", "teal"], database: ["teal", "gold"],
 folder: ["orange", "gold"], music: ["pink", "blue"], video: ["red", "blue"], book: ["green", "pink"], tag: ["pink", "orange"], link: ["blue", "pink"],
 bell: ["orange", "blue"], eye: ["teal", "gold"], star: ["gold", "red"], flag: ["red", "gold"], pin: ["pink", "blue"], map: ["green", "orange"],
 rocket: ["red", "blue"], sun: ["gold", "orange"], languages: ["violet", "pink"], lock: ["blue", "gold"], heart: ["pink", "gold"], globe: ["teal", "gold"],
 terminal: ["green", "teal"], camera: ["violet", "gold"], user: ["blue", "orange"], grid: ["teal", "orange"], filter: ["orange", "blue"], cloud: ["blue", "pink"], cloudCheck: ["blue", "green"], cloudError: ["blue", "red"], cloudOff: ["blue", "pink"],
 leaf: ["green", "gold"], arrowLeft: ["blue", "orange"], arrowRight: ["blue", "orange"], more: ["violet", "pink"], moon: ["violet", "gold"], monitor: ["blue", "violet"],
 puzzle: ["violet", "teal"], logout: ["red", "blue"], graph: ["green", "pink"],
    mail: ["blue", "gold"],
    message: ["teal", "gold"],
    users: ["orange", "pink"],
    download: ["blue", "orange"],
    upload: ["green", "pink"],
    trash: ["blue", "orange"],
    edit: ["violet", "pink"],
    plus: ["green", "gold"],
    close: ["red", "gold"],
    info: ["blue", "teal"],
    alert: ["gold", "red"],
    wifi: ["blue", "teal"],
    battery: ["green", "gold"],
    cart: ["teal", "orange"],
    card: ["violet", "gold"],
    gift: ["pink", "gold"],
    clipboard: ["blue", "orange"],
    refresh: ["teal", "blue"],
    share: ["blue", "pink"],
    compass: ["pink", "blue"]
};
// 主体 b 里哪些顶层元素用强调色（其余用主色）
const HAND_AIDX = {
    briefcase: [1], gallery: [0], search: [1], type: [1], layers: [1, 2], list: [0, 1, 2], graduation: [1], shapes: [1], import: [1], archive: [0],
    settings: [0], minimize: [2], sparkles: [1], calendar: [0, 1], bot: [0, 1, 3, 4], chart: [0], music: [0], video: [1], bell: [1], flag: [0],
    pin: [0, 2], rocket: [1, 2, 3], sun: [1], user: [1], grid: [1, 2], arrowLeft: [1], arrowRight: [1], monitor: [1, 2], logout: [0, 2], graph: [3],
    users: [2, 3],
    download: [1],
    upload: [1],
    trash: [0],
    battery: [1],
    cart: [1, 2],
    gift: [1],
    clipboard: [1],
    wifi: [2, 3],
    share: [0, 2]
};
function handSplitEls(str) {
    return String(str || "").match(/<(?:path|rect|circle|ellipse|line|polyline|polygon)\b[^>]*\/?>(?:<\/\w+>)?/g) || [];
}
function handRecolor(el, col) {
    return el.replace(/stroke="currentColor"/g, `stroke="${col}"`);
}
// 把实心素材拆成「主色块 + 强调色块 + 强调色细节 + 主色补块 + 强调色副影」
function handColorParts(key) {
    const def = SOLID_ICONS[key] || SOLID_ICONS[DEFAULT_ICON];
    const pair = HAND_PAIR[key] || ["violet", "gold"];
    const P = HAND_DEEP[pair[0]] || HAND_DEEP.violet;
    const A = HAND_ACC[pair[1]] || HAND_ACC.gold;
    const acc = HAND_AIDX[key] || [];
    const els = handSplitEls(def.b);
    let bhtml = "";
    els.forEach((e, i) => {
        const c = acc.indexOf(i) >= 0 ? A : P;
        bhtml += `<g fill="${c}" stroke="${c}" stroke-linecap="round" stroke-linejoin="round">${handRecolor(e, c)}</g>`;
    });
    let chtml = "";
    handSplitEls(def.c).forEach((e) => {
        const filled = /fill:#000/.test(e);
        const sw = (e.match(/stroke-width="([\d.]+)"/) || [, "2.1"])[1];
        chtml += `<g fill="${filled ? A : "none"}" stroke="${filled ? "none" : A}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${e.replace(/style="[^"]*"/g, "")}</g>`;
    });
    const rhtml = def.r ? `<g fill="${P}" stroke="none">${def.r.replace(/style="[^"]*"/g, "")}</g>` : "";
    let ghtml = "";
    els.forEach((e) => { ghtml += `<g fill="${A}" stroke="${A}" stroke-linecap="round" stroke-linejoin="round">${handRecolor(e, A)}</g>`; });
    return { P, A, paint: bhtml + chtml + rhtml, ghost: ghtml };
}

const PACKS = ["line", "solid", "duo", "pixel", "hand", "color", "noline"];
const PACK_LABEL = { line: "线性描边素材", solid: "面性实心素材", duo: "双色层次素材", pixel: "像素风素材", hand: "手绘风素材", color: "实心手绘素材", noline: "无描线手绘素材" };
let _handSeq = 0;

/* ------------------------------------------------------------------ *
 * 插件 → 图标：先查常用插件对照表，再按关键词猜，最后回退到「方块」
 * ------------------------------------------------------------------ */
const KNOWN = {
    "swc-project-hub": "briefcase",
    "swc-gallery": "gallery",
    "ai-title-siyuan": "type",
    "auto-favicon": "bookmark",
    "button-in-siyuan": "cursor",
    "highlight-search": "search",
    "pagescape": "layers",
    "pinch": "target",
    "siyuan-auto-directory": "list",
    "siyuan-deco": "palette",
    "siyuan-exam": "graduation",
    "siyuan-excali-studio": "shapes",
    "siyuan-floating-toc-plugin": "list",
    "siyuan-importer": "import",
    "siyuan-jsdraw-plugin": "pencil",
    "siyuan-lumina": "note",
    "siyuan-plugin-asset-management": "archive",
    "siyuan-plugin-imgreeditor": "image",
    "siyuan-plugin-publisher": "send",
    "siyuan-plugin-unsplash-cover": "image",
    "siyuan-plugin-webapp": "appWindow",
    "siyuan-plugins-foresthomepage": "home",
    "siyuan-plugins-index": "list",
    "siyuan-power-buttons": "zap",
    "siyuan-database-landscape-scrollbar": "scroll",
    "some-settings-siyuan": "settings",
    "sy-imgcompression": "minimize",
    "sy-progressive-plugin": "bookOpen",
    "simple search": "search",
    "link-icon": "link",
    "syplugin-image-pin-preview": "eye"
};

/* ------------------------------------------------------------------ *
 * 思源原生图标 → 图标 key
 * 顶栏按按钮 id，Dock 按 data-type；未列出的原生项按原 use 图标名 + 标题猜
 * ------------------------------------------------------------------ */
const NATIVE_TOPBAR = {
    barSync: ["同步", "cloudCheck"],
    barSearch: ["搜索", "search"],
    barDailyNote: ["日记", "calendar"],
    barRiffCard: ["闪卡", "layers"],
    barBack: ["返回", "arrowLeft"],
    barForward: ["前进", "arrowRight"],
    barPlugins: ["插件", "puzzle"],
    barCommand: ["命令面板", "terminal"],
    barZoom: ["缩放", "minimize"],
    barMode: ["外观模式", "sun"],
    barExit: ["退出应用", "logout"],
    barMore: ["更多", "more"]
};
// 主菜单 / 会员 / 标题由思源直接渲染文字或头像，不替换
// barSync 的 use 会被内核按同步状态改写（CloudSucc / CloudError / CloudOff / Clock / Cloud），
// 不跳过，改为按当前状态映射对应图标；同步进行中让出位置给内核的加载动画
const NATIVE_TOPBAR_SKIP = new Set(["barMainMenu", "toolbarVIP", "toolbarTitle"]);
const NATIVE_DOCK = {
    file: ["文档树", "folder"],
    outline: ["大纲", "list"],
    inbox: ["收集箱", "archive"],
    bookmark: ["书签", "bookmark"],
    tag: ["标签", "tag"],
    agentChat: ["AI 对话", "bot"],
    graph: ["关系图", "graph"],
    globalGraph: ["全局关系图", "globe"],
    backlink: ["反向链接", "link"]
};

const RULES = [
    [/mail|邮箱|envelope/, "mail"],
    [/message|消息|聊天|chat/, "message"],
    [/users|成员|团队|team/, "users"],
    [/download|下载/, "download"],
    [/upload|上传/, "upload"],
    [/trash|delete|删除|回收站/, "trash"],
    [/edit|编辑|修改/, "edit"],
    [/cart|shop|商城|购物/, "cart"],
    [/gift|礼物/, "gift"],
    [/compass|导航/, "compass"],
    [/wifi|网络/, "wifi"],
    [/battery|电量|电池/, "battery"],
    [/clipboard|剪贴板|粘贴/, "clipboard"],
    [/share|分享|共享/, "share"],
    [/refresh|刷新|reload/, "refresh"],
    [/card|银行卡|支付/, "card"],
    [/alert|警告|warning/, "alert"],
    [/project|项目|工程|管家/, "briefcase"],
    [/gallery|album|图库|相册/, "gallery"],
    [/exam|考试|刷题|题库/, "graduation"],
    [/title|标题/, "type"],
    [/favicon|书签/, "bookmark"],
    [/button|按钮/, "cursor"],
    [/search|搜索|查找/, "search"],
    [/outline|toc|大纲/, "list"],
    [/directory|目录|index|索引/, "list"],
    [/deco|装饰|美化|主题|theme|外观|样式/, "palette"],
    [/excalidraw/, "shapes"],
    [/excali|whiteboard|白板|手绘|draw|画板/, "pencil"],
    [/import|导入/, "import"],
    [/publish|发布|share/, "send"],
    [/cover|封面|wallpaper|壁纸|image|img|图片|图像|photo/, "image"],
    [/webapp|web工具|网页/, "appWindow"],
    [/home|主页|首页/, "home"],
    [/power|随心按|快捷/, "zap"],
    [/scroll|滚动/, "scroll"],
    [/setting|设置/, "settings"],
    [/compress|压缩/, "minimize"],
    [/progress|渐进|学习|read|阅读/, "bookOpen"],
    [/pin|悬浮预览/, "eye"],
    [/ai|gpt|copilot|assistant|助手|智能/, "sparkles"],
    [/calendar|日历|日程/, "calendar"],
    [/task|todo|待办|习惯|打卡/, "checkSquare"],
    [/pdf|document|文档|脚注|footnote/, "fileText"],
    [/chat|bot|对话|助理/, "bot"],
    [/chart|统计|看板|stats/, "chart"],
    [/clock|timer|计时|时间/, "clock"],
    [/code|代码|snippet/, "code"],
    [/database|数据库|表格/, "database"],
    [/folder|文件夹|树/, "folder"],
    [/music|音乐|音频/, "music"],
    [/video|视频/, "video"],
    [/tag|标签/, "tag"],
    [/link|链接/, "link"],
    [/bell|提醒|通知/, "bell"],
    [/star|收藏/, "star"],
    [/flag/, "flag"],
    [/map|地图/, "map"],
    [/rocket/, "rocket"],
    [/translate|翻译/, "languages"],
    [/weather|天气/, "sun"],
    [/lock|锁/, "lock"],
    [/note|笔记|memo|记录/, "note"],
    [/eye|preview|预览/, "eye"],
    [/user|用户/, "user"],
    [/cloud|云/, "cloud"],
    [/globe|global|地球|全球/, "globe"],
    [/leaf|叶/, "leaf"],
    [/puzzle|拼图/, "puzzle"],
    [/monitor|screen|display|显示器/, "monitor"],
    [/moon|night|夜间|深色/, "moon"],
    [/sun|light|日间|浅色/, "sun"],
    [/arrow|back|forward|返回|前进/, "arrowRight"]
];

function autoIconFor(name, displayName) {
    const id = String(name || "").toLowerCase();
    if (KNOWN[id] && ICONS[KNOWN[id]]) return KNOWN[id];
    const text = id + " " + String(displayName || "").toLowerCase();
    for (let i = 0; i < RULES.length; i++) {
        if (RULES[i][0].test(text)) return RULES[i][1];
    }
    return DEFAULT_ICON;
}

/* ------------------------------------------------------------------ *
 * 配置与工具
 * ------------------------------------------------------------------ */
function normalizeConf(raw) {
    const src = raw && typeof raw === "object" ? raw : {};
    let stroke = [1.5, 1.8, 2.2].includes(Number(src.stroke)) ? Number(src.stroke) : DEFAULT_CONF.stroke;
    const round = true;
    // 指定了风格预设就以预设为准；旧配置没有 iconStyle（或是已取消的平头预设）时按线宽归到三档之一
    const preset = ICON_STYLES.find((x) => x.id === src.iconStyle);
    if (preset) {
        stroke = preset.stroke;
    }
    const conf = {
        enabled: src.enabled !== false,
        topbar: src.topbar !== false,
        dock: src.dock !== false,
        native: src.native !== false,
        pack: PACKS.includes(src.pack) ? src.pack : "line",
        iconStyle: preset ? preset.id : matchIconStyle(stroke),
        stroke,
        round,
        excluded: Array.isArray(src.excluded) ? src.excluded.filter((x) => typeof x === "string") : [],
        overrides: {}
    };
    if (!conf.excluded.includes(PLUGIN_NAME)) conf.excluded.push(PLUGIN_NAME);
    if (src.overrides && typeof src.overrides === "object") {
        Object.keys(src.overrides).forEach((k) => {
            const key = src.overrides[k];
            if (typeof key === "string" && ICONS[key]) conf.overrides[k] = key;
        });
    }
    return conf;
}

function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
}

function sigOf(key, conf) {
    if (conf.pack === "solid") return `${key}|solid`;
    if (conf.pack === "duo") return `${key}|duo`;
    if (conf.pack === "pixel") return `${key}|pixel`;
    if (conf.pack === "hand") return `${key}|hand`;
    if (conf.pack === "color") return `${key}|color`;
    if (conf.pack === "noline") return `${key}|noline`;
    return `${key}|${conf.stroke}|${conf.round ? 1 : 0}`;
}

function solidIconSvg(key) {
    const def = SOLID_ICONS[key] || SOLID_ICONS[DEFAULT_ICON];
    const mid = `iu-sm-${key}`;
    // 实心素材：用 mask 把细节镂空成透明负形（白=保留，黑=挖空，r=挖空后补回的实心）
    return `<svg data-iu-svg="1" data-iu-pack="solid" data-iu-key="${key}" data-iu-sig="${key}|solid" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:none">` +
        `<defs><mask id="${mid}" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">` +
        `<rect x="0" y="0" width="24" height="24" fill="#fff"/>` +
        (def.c ? `<g fill="none" stroke="#000" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${def.c}</g>` : "") +
        (def.r ? `<g style="fill:#fff;stroke:none">${def.r}</g>` : "") +
        `</mask></defs>` +
        `<g fill="currentColor" stroke="none" mask="url(#${mid})">${def.b}</g></svg>`;
}

function duoIconSvg(key) {
    const line = ICONS[key] || ICONS[DEFAULT_ICON];
    const solid = SOLID_ICONS[key] || SOLID_ICONS[DEFAULT_ICON];
    return `<svg data-iu-svg="1" data-iu-pack="duo" data-iu-key="${key}" data-iu-sig="${key}|duo" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:none">` +
        `<g opacity="0.3" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${solid.b}</g>` +
        `<g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${line[1]}</g></svg>`;
}

function pixelIconSvg(key) {
    const bits = PIXEL_ICONS[key] || PIXEL_ICONS[DEFAULT_ICON];
    // 同一行相邻的实心像素合并成一条横条，整枚图标只需一个 path
    let d = "";
    for (let r = 0; r < 16; r++) {
        let c = 0;
        while (c < 16) {
            if (bits[r * 16 + c] === "#") {
                const s = c;
                while (c < 16 && bits[r * 16 + c] === "#") c++;
                d += `M${s} ${r}h${c - s}v1h${s - c}z`;
            } else {
                c++;
            }
        }
    }
    return `<svg data-iu-svg="1" data-iu-pack="pixel" data-iu-key="${key}" data-iu-sig="${key}|pixel" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" style="fill:none;stroke:none"><path d="${d}" fill="currentColor" stroke="none"/></svg>`;
}

function handTilt(key) {
    let h = 0;
    for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) % 997;
    return (h % 9) - 4; // -4° ~ 4° 固定小倾角，手画的不规整感
}
function handFilter(id, seed, bf, sc, oct) {
    return `<filter id="${id}" x="-25%" y="-25%" width="150%" height="150%"><feTurbulence type="fractalNoise" baseFrequency="${bf}" numOctaves="${oct}" seed="${seed}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${sc}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
}
function handIconSvg(key) {
    const def = ICONS[key] || ICONS[DEFAULT_ICON];
    const n = ++_handSeq;
    const idA = `iu-hd-a-${n}`, idB = `iu-hd-b-${n}`;
    const rot = handTilt(key);
    return `<svg data-iu-svg="1" data-iu-pack="hand" data-iu-key="${key}" data-iu-sig="${key}|hand" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:none">` +
        `<defs>${handFilter(idA, 5, 0.04, 3.4, 3)}${handFilter(idB, 9, 0.06, 3.8, 2)}</defs>` +
        `<g transform="rotate(${rot} 12 12)">` +
        `<g filter="url(#${idA})" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${def[1]}</g>` +
        `<g filter="url(#${idB})" transform="translate(0.4 -0.35) rotate(${-rot * 0.5} 12 12)" opacity="0.42" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">${def[1]}</g>` +
        `</g></svg>`;
}
function colorHandIconSvg(key) {
    const line = ICONS[key] || ICONS[DEFAULT_ICON];
    const parts = handColorParts(key);
    const n = ++_handSeq;
    const idA = `iu-hd-a-${n}`, idB = `iu-hd-b-${n}`, idC = `iu-hd-c-${n}`;
    const rot = handTilt(key);
    return `<svg data-iu-svg="1" data-iu-pack="color" data-iu-key="${key}" data-iu-sig="${key}|color" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:none">` +
        `<defs>${handFilter(idA, 7, 0.05, 3, 2)}${handFilter(idB, 15, 0.06, 3.6, 2)}${handFilter(idC, 5, 0.045, 2.6, 2)}</defs>` +
        `<g transform="rotate(${rot} 12 12)">` +
        `<g filter="url(#${idB})" opacity="0.4" transform="translate(0.55 -0.5)">${parts.ghost}</g>` +
        `<g filter="url(#${idA})">${parts.paint}</g>` +
        `<g filter="url(#${idC})" fill="none" stroke="currentColor" opacity="0.8" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${line[1]}</g>` +
        `</g></svg>`;
}

function nolineHandIconSvg(key) {
    const parts = handColorParts(key);
    const n = ++_handSeq;
    const idA = `iu-hd-a-${n}`, idB = `iu-hd-b-${n}`;
    const rot = handTilt(key);
    return `<svg data-iu-svg="1" data-iu-pack="noline" data-iu-key="${key}" data-iu-sig="${key}|noline" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:none">` +
        `<defs>${handFilter(idA, 7, 0.05, 3, 2)}${handFilter(idB, 15, 0.06, 3.6, 2)}</defs>` +
        `<g transform="rotate(${rot} 12 12)">` +
        `<g filter="url(#${idB})" opacity="0.4" transform="translate(0.55 -0.5)">${parts.ghost}</g>` +
        `<g filter="url(#${idA})">${parts.paint}</g>` +
        `</g></svg>`;
}

function iconSvg(key, conf) {
    if (conf.pack === "solid") return solidIconSvg(key);
    if (conf.pack === "duo") return duoIconSvg(key);
    if (conf.pack === "pixel") return pixelIconSvg(key);
    if (conf.pack === "hand") return handIconSvg(key);
    if (conf.pack === "color") return colorHandIconSvg(key);
    if (conf.pack === "noline") return nolineHandIconSvg(key);
    const def = ICONS[key] || ICONS[DEFAULT_ICON];
    const cap = conf.round ? "round" : "butt";
    const join = conf.round ? "round" : "miter";
    // 内联 style 必须写：思源有全局 svg{fill:currentColor}，否则线框会被填成实心
    return `<svg data-iu-svg="1" data-iu-pack="line" data-iu-key="${key}" data-iu-sig="${sigOf(key, conf)}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${conf.stroke}" stroke-linecap="${cap}" stroke-linejoin="${join}" style="fill:none;stroke:currentColor" aria-hidden="true">${def[1]}</svg>`;
}

/* ================================================================== *
 * Plugin
 * ================================================================== */
class SwcIconUnify extends Plugin {
    async onload() {
        this._applied = new Set();    // 当前被我们替换过的元素
        this._obs = null;
        this._obs2 = null;
        this._syncObs = null;
        this._syncEl = null;
        this._sweepTimer = 0;
        this._saveTimer = 0;
        this._timers = [];
        this._dockMap = null;
        this._panel = null;
        this._picker = null;
        this._targets = [];
        this._lastListSig = "";
        this._query = "";

        let saved = null;
        try {
            saved = await this.loadData(CONF_NAME);
        } catch (e) {
            saved = null;
        }
        this.conf = normalizeConf(saved);

        this.setupSetting();

        this.addCommand({
            id: "open-icon-unify-setting",
            langKey: "openSetting",
            langText: "打开「图标统一」设置",
            callback: () => this.openSetting()
        });

        this._onKeydown = (e) => {
            if (e.key === "Escape" && this._picker) {
                e.stopPropagation();
                this._closePicker();
            }
        };
        document.addEventListener("keydown", this._onKeydown, true);

        this.start();
    }

    onunload() {
        if (this._obs) {
            this._obs.disconnect();
            this._obs = null;
        }
        if (this._obs2) {
            this._obs2.disconnect();
            this._obs2 = null;
        }
        if (this._syncObs) {
            this._syncObs.disconnect();
            this._syncObs = null;
        }
        this._syncEl = null;
        if (this._sweepTimer) {
            clearTimeout(this._sweepTimer);
            this._sweepTimer = 0;
        }
        this._timers.forEach((t) => clearTimeout(t));
        this._timers = [];
        clearTimeout(this._saveTimer);
        this._saveTimer = 0;
        document.removeEventListener("keydown", this._onKeydown, true);
        this._closePicker();
        this.restoreAll();
        this._panel = null;
        // 关闭前把最新配置落盘，避免防抖期间丢改动
        try {
            this.saveData(CONF_NAME, this.conf);
        } catch (e) {
            /* 忽略卸载时的保存异常 */
        }
    }

    /* ---------- 监听与扫描 ---------- */

    start() {
        if (this._obs) this._obs.disconnect();
        this._obs = new MutationObserver((muts) => this._onMutations(muts));
        this._obs.observe(document.body, { childList: true, subtree: true });
        // 外观模式切换时思源只改 <html data-theme-mode>，用它来刷新「外观模式」的原生图标
        if (this._obs2) this._obs2.disconnect();
        this._obs2 = new MutationObserver(() => this.scheduleSweep());
        this._obs2.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme-mode"] });

        this.sweep();
        // 其他插件可能在各自的 onload 末尾才挂图标，补扫几次兜底
        [80, 300, 800, 1800, 3500].forEach((ms) => {
            const t = setTimeout(() => {
                if (this.app) this.sweep();
            }, ms);
            this._timers.push(t);
        });
    }

    _onMutations(muts) {
        for (let i = 0; i < muts.length; i++) {
            const m = muts[i];
            const target = m.target.nodeType === 1 ? m.target : m.target.parentElement;
            if (target && target.closest && (target.closest("#toolbar") || target.closest(".dock"))) {
                this.scheduleSweep();
                return;
            }
            for (let j = 0; j < m.addedNodes.length; j++) {
                const n = m.addedNodes[j];
                if (n.nodeType !== 1) continue;
                const hit = n.matches && n.matches("#toolbar, #toolbar > *, .dock, .dock__item, .dock__items");
                const inner = !hit && n.querySelector && n.querySelector("#toolbar, .dock, .dock__item");
                if (hit || inner) {
                    this.scheduleSweep();
                    return;
                }
            }
        }
    }

    scheduleSweep() {
        if (this._sweepTimer) return;
        this._sweepTimer = setTimeout(() => {
            this._sweepTimer = 0;
            if (this.app) this.sweep();
        }, 16);
    }

    sweep() {
        if (!this.app) return;
        if (!this.conf.enabled) {
            this.restoreAll();
            this._refreshPanel();
            return;
        }
        this._dockMap = null;
        // 同步按钮的状态全写在它自身的属性上（use 的 xlink:href / aria-busy / class），单独盯着它
        const syncEl = document.getElementById("barSync");
        if (syncEl) this._watchSync(syncEl);
        const desired = new Set();
        const want = (el, key) => {
            this._apply(el, key);
            desired.add(el);
        };

        if (this.conf.topbar) {
            document.querySelectorAll('#toolbar [id^="plugin_"]:not([data-topbar-custom])').forEach((el) => {
                const name = this._topbarOwner(el);
                if (!name || this._isExcluded(name)) return;
                want(el, this._iconFor(name));
            });
        }
        if (this.conf.dock) {
            document.querySelectorAll(".dock .dock__item[data-type]").forEach((el) => {
                const name = this._dockOwner(el);
                if (!name || this._isExcluded(name)) return;
                want(el, this._iconFor(name));
            });
        }
        if (this.conf.native) {
            this._nativeTopbarEls().forEach((el) => {
                const key = "sys:topbar:" + el.id;
                if (this._isExcluded(key)) return;
                if (el.id === "barSync" && this._nativeSyncBusy(el)) return;
                want(el, this._iconForNative(key, el));
            });
            this._nativeDockEls().forEach((el) => {
                const key = "sys:dock:" + el.getAttribute("data-type");
                if (this._isExcluded(key)) return;
                want(el, this._iconForNative(key, el));
            });
        }
        // 取消勾选 / 关闭生效范围 / 改回自动后，恢复原图标
        Array.from(this._applied).forEach((el) => {
            if (!desired.has(el)) this._restoreEl(el);
        });
        this._refreshPanel();
    }

    _watchSync(el) {
        if (this._syncEl === el && this._syncObs) return;
        if (this._syncObs) this._syncObs.disconnect();
        this._syncEl = el;
        this._syncObs = new MutationObserver(() => this.scheduleSweep());
        // 不用 attributeFilter：Chrome 对 xlink:href 这类带前缀的属性在过滤模式下不回报变化
        this._syncObs.observe(el, { attributes: true, subtree: true });
    }

    /* 叠加式替换：原 DOM 原样保留（内核会读 use 保存布局 / 切主题），只加类隐藏并插入我们的 svg */
    _apply(el, key) {
        const sig = sigOf(key, this.conf);
        const cur = el.querySelector(":scope > svg[data-iu-svg]");
        if (cur && cur.getAttribute("data-iu-sig") === sig && el.classList.contains("swc-iu-el")) return;
        if (cur) cur.remove();
        el.classList.add("swc-iu-el");
        el.insertAdjacentHTML("afterbegin", iconSvg(key, this.conf));
        this._applied.add(el);
    }

    _restoreEl(el) {
        el.querySelectorAll(":scope > svg[data-iu-svg]").forEach((n) => n.remove());
        el.classList.remove("swc-iu-el");
        this._applied.delete(el);
    }

    restoreAll() {
        Array.from(this._applied).forEach((el) => this._restoreEl(el));
        this._applied.clear();
    }

    /* ---------- 原生图标（系统图标）识别 ---------- */

    _nativeTopbarEls() {
        return Array.from(document.querySelectorAll("#toolbar .toolbar__item")).filter((el) => {
            const id = el.id || "";
            if (!id || id.startsWith("plugin_")) return false;
            if (el.hasAttribute("data-topbar-custom")) return false;
            if (NATIVE_TOPBAR_SKIP.has(id)) return false;
            if (el.querySelector(".toolbar__text")) return false;
            if (!el.querySelector("use, svg")) return false;
            return true;
        });
    }

    _nativeDockEls() {
        this._ensureDockMap();
        return Array.from(document.querySelectorAll(".dock .dock__item[data-type]")).filter((el) => {
            const type = el.getAttribute("data-type");
            if (!type) return false;
            if (this._dockMap && this._dockMap.has(type)) return false;
            return true;
        });
    }

    _nativeSurfaceName(key) {
        return key.startsWith("sys:topbar:") ? "topbar" : "dock";
    }

    _nativeDisp(key, el) {
        if (key.startsWith("sys:topbar:")) {
            const id = key.slice("sys:topbar:".length);
            if (NATIVE_TOPBAR[id]) return NATIVE_TOPBAR[id][0];
            return this._cleanTitle(el.getAttribute("aria-label"), id);
        }
        const type = key.slice("sys:dock:".length);
        if (NATIVE_DOCK[type]) return NATIVE_DOCK[type][0];
        return this._cleanTitle(el.getAttribute("data-title"), type);
    }

    _cleanTitle(raw, fallback) {
        const t = String(raw || "").trim();
        if (!t) return fallback;
        return t.split(/\s+/)[0] || fallback;
    }

    _nativeAutoKey(key, el) {
        if (key === "sys:topbar:barSync") return this._nativeSyncKey(el);
        if (key === "sys:topbar:barMode") return this._nativeModeKey(el);
        if (key.startsWith("sys:topbar:")) {
            const id = key.slice("sys:topbar:".length);
            if (NATIVE_TOPBAR[id]) return NATIVE_TOPBAR[id][1];
            return this._iconFromOriginal(el, el.getAttribute("aria-label"));
        }
        const type = key.slice("sys:dock:".length);
        if (NATIVE_DOCK[type]) return NATIVE_DOCK[type][1];
        return this._iconFromOriginal(el, el.getAttribute("data-title"));
    }

    _iconFromOriginal(el, title) {
        const use = el.querySelector("use");
        if (!use) return DEFAULT_ICON;
        const href = use.getAttribute("xlink:href") || use.getAttribute("href") || "";
        const iconName = href.split("#").pop().replace(/^icon/, "");
        if (!iconName) return DEFAULT_ICON;
        return autoIconFor(iconName.toLowerCase(), title || "");
    }

    // 同步按钮：思源内核按同步状态改写原 use，读取它映射到对应图标
    _nativeSyncKey(el) {
        const use = el.querySelector("use");
        const href = (use && (use.getAttribute("xlink:href") || use.getAttribute("href"))) || "";
        if (/iconCloudSucc/i.test(href)) return "cloudCheck";
        if (/iconCloudError/i.test(href)) return "cloudError";
        if (/iconCloudOff/i.test(href)) return "cloudOff";
        if (/iconClock/i.test(href)) return "clock";
        return "cloud";
    }

    // 同步进行中：内核把原 svg 隐藏并插入 .b3-loading 转圈，此时让出位置不叠加
    _nativeSyncBusy(el) {
        return el.getAttribute("aria-busy") === "true" || !!el.querySelector(".b3-loading");
    }

    _nativeModeKey(el) {
        const use = el.querySelector("use");
        const href = (use && (use.getAttribute("xlink:href") || use.getAttribute("href"))) || "";
        if (/iconDark/i.test(href)) return "moon";
        if (/iconMode/i.test(href)) return "monitor";
        if (/iconLight/i.test(href)) return "sun";
        const mode = document.documentElement.getAttribute("data-theme-mode");
        return mode === "dark" ? "moon" : "sun";
    }

    _iconForNative(key, el) {
        const ov = this.conf.overrides[key];
        if (ov && ICONS[ov]) return ov;
        return this._nativeAutoKey(key, el);
    }

    /* ---------- 识别归属插件 ---------- */

    _topbarOwner(el) {
        const id = el.id || "";
        if (!id.startsWith("plugin_")) return null;
        const rest = id.slice(7);
        const colon = rest.indexOf(":");
        if (colon > 0) {
            try {
                return decodeURIComponent(rest.slice(0, colon));
            } catch (e) {
                return rest.slice(0, colon);
            }
        }
        // 没有显式 id 的顶栏按钮：id 形如 plugin_<插件名>_<序号>
        const list = (this.app && this.app.plugins) || [];
        for (let i = 0; i < list.length; i++) {
            const n = list[i] && list[i].name;
            if (typeof n === "string" && rest.startsWith(n + "_") && /^\d+$/.test(rest.slice(n.length + 1))) return n;
        }
        return null;
    }

    _ensureDockMap() {
        if (this._dockMap) return;
        this._dockMap = new Map();
        const list = (this.app && this.app.plugins) || [];
        list.forEach((p) => {
            if (!p || !p.docks) return;
            Object.keys(p.docks).forEach((k) => this._dockMap.set(k, p.name));
        });
    }

    _dockOwner(el) {
        const type = el.getAttribute("data-type");
        if (!type) return null;
        this._ensureDockMap();
        return this._dockMap.get(type) || null;
    }

    _dispName(name) {
        const list = (this.app && this.app.plugins) || [];
        const p = list.find((x) => x && x.name === name);
        if (p && p.displayName) return p.displayName;
        return name;
    }

    _isExcluded(name) {
        return name === PLUGIN_NAME || this.conf.excluded.includes(name);
    }

    _iconFor(name) {
        const ov = this.conf.overrides[name];
        if (ov && ICONS[ov]) return ov;
        return autoIconFor(name, this._dispName(name));
    }

    _isReplaced(t) {
        if (!t || t.excluded || !this.conf.enabled) return false;
        if (t.kind === "native") return !!this.conf.native;
        if (this.conf.topbar && t.surfaces.has("topbar")) return true;
        if (this.conf.dock && t.surfaces.has("dock")) return true;
        return false;
    }

    /* ---------- 配置保存与提交 ---------- */

    _scheduleSave() {
        clearTimeout(this._saveTimer);
        this._saveTimer = setTimeout(() => {
            this._saveTimer = 0;
            this._saveNow();
        }, 300);
    }

    async _saveNow() {
        try {
            await this.saveData(CONF_NAME, this.conf);
        } catch (e) {
            console.warn("[swc-icon-unify] 保存配置失败", e);
        }
    }

    commit() {
        this.conf = normalizeConf(this.conf);
        this.sweep();
        this._scheduleSave();
    }

    /* ---------- 设置面板 ---------- */

    openSetting() {
        this.setting.open(CONFIG_TITLE);
    }

    setupSetting() {
        this.setting = new Setting({
            destroyCallback: () => {
                this._panel = null;
                this._closePicker();
            }
        });
        this.setting.addItem({
            title: "",
            description: "",
            direction: "row",
            createActionElement: () => this._buildPanel()
        });
    }

    _buildPanel() {
        const root = document.createElement("div");
        root.className = "swc-iu";
        root.innerHTML = `
            <div class="swc-iu-master">
                <div class="swc-iu-master__txt">
                    <div class="swc-iu-master__t">启用图标替换</div>
                    <div class="swc-iu-master__s">把其他插件与思源原生在顶栏、Dock 上的图标统一成同一套黑白线条</div>
                </div>
                <button type="button" class="swc-iu-sw" data-act="master" role="switch" aria-checked="true"><i></i></button>
            </div>
            <div class="swc-iu-cards">
                <div class="swc-iu-card">
                    <div class="swc-iu-card__h">生效范围</div>
                    <div class="swc-iu-card__b">
                        <div class="swc-iu-pillgroup" role="group" aria-label="生效范围">
                            <button type="button" class="swc-iu-tag" data-act="topbar" role="switch">顶栏图标</button>
                            <button type="button" class="swc-iu-tag" data-act="dock" role="switch">Dock 侧栏图标</button>
                            <button type="button" class="swc-iu-tag" data-act="native" role="switch">系统图标</button>
                        </div>
                    </div>
                </div>
                <div class="swc-iu-card swc-iu-stylecard">
                    <div class="swc-iu-card__h">图标风格</div>
                    <div class="swc-iu-card__b">
                        <div class="swc-iu-pillgroup swc-iu-stylegroup" data-act="iconstyle" role="group" aria-label="图标风格">
                            ${ICON_STYLES.map((x) => `<button type="button" data-v="${x.id}" title="${x.label} · 线宽 ${x.stroke}">${x.label}</button>`).join("")}
                        </div>
                    </div>
                </div>
            </div>
            <div class="swc-iu-packbar">
                <span class="swc-iu-lab">图标素材</span>
                <div class="swc-iu-seg" data-act="pack" role="group" aria-label="图标素材">
                    <button type="button" data-v="line">线性</button><button type="button" data-v="solid">面性</button><button type="button" data-v="duo">双色</button><button type="button" data-v="pixel">像素</button><button type="button" data-v="hand">手绘</button><button type="button" data-v="color">实心手绘</button><button type="button" data-v="noline">无描线</button>
                </div>
            </div>
            <div class="swc-iu-listhead">
                <div class="swc-iu-listhead__t">已识别图标<span class="swc-iu-cnt"></span></div>
                <div class="swc-iu-searchwrap">
                    <svg class="swc-iu-searchicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" style="fill:none;stroke:currentColor" aria-hidden="true"><circle cx="11" cy="11" r="6.2"/><path d="M15.6 15.6l4.6 4.6"/></svg>
                    <input class="swc-iu-search" type="text" placeholder="搜索插件或系统图标" autocomplete="off" spellcheck="false">
                </div>
            </div>
            <div class="swc-iu-list"></div>
            <div class="swc-iu-foot">改动即时生效并自动保存；七套素材（线性描边 / 面性实心 / 双色层次 / 像素风 / 手绘风 / 实心手绘 / 无描线手绘）中，除「实心手绘」「无描线手绘」自带彩色外，其余为黑白单色、颜色跟随思源主题文字色。取消勾选、关闭范围或停用本插件后，对应图标会自动还原。</div>
        `;

        this._panel = {
            root,
            list: root.querySelector(".swc-iu-list"),
            cnt: root.querySelector(".swc-iu-cnt"),
            search: root.querySelector(".swc-iu-search")
        };

        root.addEventListener("click", (ev) => {
            const btn = ev.target.closest ? ev.target.closest("button") : null;
            if (!btn || !root.contains(btn)) return;

            if (btn.classList.contains("swc-iu-check")) {
                const row = btn.closest(".swc-iu-row");
                const name = row && row.getAttribute("data-name");
                if (!name || name === PLUGIN_NAME) return;
                const i = this.conf.excluded.indexOf(name);
                if (i >= 0) this.conf.excluded.splice(i, 1);
                else this.conf.excluded.push(name);
                this.commit();
                return;
            }
            if (btn.classList.contains("swc-iu-pick")) {
                const row = btn.closest(".swc-iu-row");
                const name = row && row.getAttribute("data-name");
                if (name) this._openPicker(name);
                return;
            }

            const actEl = btn.closest("[data-act]");
            const act = actEl ? actEl.getAttribute("data-act") : null;
            if (act === "master") {
                this.conf.enabled = !this.conf.enabled;
                this.commit();
            } else if (act === "topbar") {
                this.conf.topbar = !this.conf.topbar;
                this.commit();
            } else if (act === "dock") {
                this.conf.dock = !this.conf.dock;
                this.commit();
            } else if (act === "native") {
                this.conf.native = !this.conf.native;
                this.commit();
            } else if (act === "pack" && btn.dataset.v) {
                this.conf.pack = PACKS.includes(btn.dataset.v) ? btn.dataset.v : "line";
                this.commit();
            } else if (act === "iconstyle" && btn.dataset.v) {
                const st = ICON_STYLES.find((x) => x.id === btn.dataset.v);
                if (st) {
                    this.conf.iconStyle = st.id;
                    this.conf.stroke = st.stroke;
                    this.conf.round = true;
                    this.commit();
                }
            }
        });

        this._panel.search.addEventListener("input", () => {
            this._query = this._panel.search.value.trim().toLowerCase();
            this._renderList(true);
        });

        this._renderPanelState();
        this._renderList(true);
        return root;
    }

    _renderPanelState() {
        const p = this._panel;
        if (!p) return;
        const setSw = (sel, on) => {
            const el = p.root.querySelector(sel);
            if (!el) return;
            el.classList.toggle("is-on", !!on);
            el.setAttribute("aria-checked", on ? "true" : "false");
        };
        setSw('[data-act="master"]', this.conf.enabled);
        setSw('[data-act="topbar"]', this.conf.topbar);
        setSw('[data-act="dock"]', this.conf.dock);
        setSw('[data-act="native"]', this.conf.native);
        p.root.classList.toggle("is-off", !this.conf.enabled);
        p.root.classList.toggle("is-solid", this.conf.pack !== "line");
        p.root.querySelectorAll('[data-act="pack"] button').forEach((b) => {
            b.classList.toggle("is-on", PACKS.includes(b.dataset.v) && b.dataset.v === this.conf.pack);
        });
        p.root.querySelectorAll('[data-act="iconstyle"] button').forEach((b) => {
            b.classList.toggle("is-on", b.dataset.v === this.conf.iconStyle);
        });
    }

    _renderList(force) {
        const p = this._panel;
        if (!p) return;
        this._targets = this._collectTargets();
        const sig = JSON.stringify([
            this._query, this.conf.enabled, this.conf.topbar, this.conf.dock, this.conf.native, this.conf.pack, this.conf.stroke, this.conf.round,
            this.conf.excluded, this.conf.overrides,
            this._targets.map((t) => [t.name, t.kind, t.key, t.autoKey, t.custom, t.excluded, t.disp, Array.from(t.surfaces), Array.from(t.titles)])
        ]);
        if (!force && sig === this._lastListSig) return;
        this._lastListSig = sig;

        const replaced = this._targets.filter((t) => this._isReplaced(t)).length;
        p.cnt.textContent = `共 ${this._targets.length} 个 · 已替换 ${replaced} 个`;

        const q = this._query;
        const shown = this._targets.filter((t) => !q || t.filter.indexOf(q) >= 0);
        if (!this._targets.length) {
            p.list.innerHTML = `<div class="swc-iu-empty">还没有发现可替换的顶栏 / Dock 图标</div>`;
            return;
        }
        if (!shown.length) {
            p.list.innerHTML = `<div class="swc-iu-empty">没有匹配「${esc(q)}」的图标</div>`;
            return;
        }
        const styleConf = { pack: this.conf.pack, stroke: this.conf.stroke, round: this.conf.round };
        const oldTop = p.list.scrollTop;
        const rowHtml = (t) => {
            const isNative = t.kind === "native";
            const surf = isNative
                ? "原生"
                : Array.from(t.surfaces).map((s) => (s === "topbar" ? "顶栏" : "Dock")).join(" · ");
            const extra = Array.from(t.titles).filter((x) => x && x !== t.disp);
            const titles = extra.slice(0, 2).join(" / ");
            const sub = isNative
                ? `思源原生 · ${t.surfaces.has("topbar") ? "顶栏" : "Dock"}`
                : `${esc(t.name)}${titles ? " · " + esc(titles) : ""}`;
            return `<div class="swc-iu-row${t.excluded ? " is-excluded" : ""}${isNative ? " is-native" : ""}" data-name="${esc(t.name)}">
                <button type="button" class="swc-iu-check" role="switch" aria-checked="${t.excluded ? "false" : "true"}" title="${t.excluded ? "点击恢复替换" : "点击不替换"}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="fill:none;stroke:currentColor" aria-hidden="true"><path d="M5.5 12.5l4.2 4.2 8.8-9.2"/></svg></button>
                <span class="swc-iu-pv">${iconSvg(t.key, styleConf)}</span>
                <div class="swc-iu-meta">
                    <div class="swc-iu-nm">${esc(t.disp)}</div>
                    <div class="swc-iu-sub">${sub}</div>
                </div>
                <span class="swc-iu-surf">${surf}</span>
                <span class="swc-iu-mode${t.custom ? " is-custom" : ""}">${t.custom ? "自定义" : "自动"}</span>
                <button type="button" class="swc-iu-pick">选择图标</button>
            </div>`;
        };
        const shownPlugins = shown.filter((t) => t.kind !== "native");
        const shownNatives = shown.filter((t) => t.kind === "native");
        let html = shownPlugins.map(rowHtml).join("");
        if (shownNatives.length) {
            if (shownPlugins.length) html += `<div class="swc-iu-group">思源原生图标</div>`;
            html += shownNatives.map(rowHtml).join("");
        }
        p.list.innerHTML = html;
        p.list.scrollTop = oldTop;
    }

    _refreshPanel() {
        if (!this._panel) return;
        this._renderPanelState();
        this._renderList(false);
    }

    _collectTargets() {
        this._dockMap = null;
        const map = new Map();
        const touch = (name, surface, title) => {
            let t = map.get(name);
            if (!t) {
                t = { name, kind: "plugin", surfaces: new Set(), titles: new Set() };
                map.set(name, t);
            }
            t.surfaces.add(surface);
            if (title) t.titles.add(title);
        };
        document.querySelectorAll('#toolbar [id^="plugin_"]:not([data-topbar-custom])').forEach((el) => {
            const n = this._topbarOwner(el);
            if (n) touch(n, "topbar", el.getAttribute("aria-label"));
        });
        document.querySelectorAll(".dock .dock__item[data-type]").forEach((el) => {
            const n = this._dockOwner(el);
            if (n) touch(n, "dock", el.getAttribute("data-title"));
        });

        const finish = (t, autoKey) => {
            t.disp = t.disp || this._dispName(t.name);
            t.excluded = this._isExcluded(t.name);
            const ov = this.conf.overrides[t.name];
            t.custom = !!(ov && ICONS[ov]);
            t.autoKey = autoKey || autoIconFor(t.name, t.disp);
            t.key = t.custom ? ov : t.autoKey;
            t.filter = `${t.disp} ${t.name} ${Array.from(t.titles).join(" ")}${t.kind === "native" ? " 原生 系统" : ""}`.toLowerCase();
            return t;
        };

        const pluginArr = Array.from(map.values()).map((t) => finish(t));
        pluginArr.sort((a, b) => String(a.disp).localeCompare(String(b.disp), "zh-CN"));

        const nativeArr = [];
        this._nativeTopbarEls().forEach((el) => {
            const key = "sys:topbar:" + el.id;
            const t = {
                name: key, kind: "native", surfaces: new Set(["topbar"]),
                titles: new Set(), disp: this._nativeDisp(key, el)
            };
            nativeArr.push(finish(t, this._nativeAutoKey(key, el)));
        });
        this._nativeDockEls().forEach((el) => {
            const type = el.getAttribute("data-type");
            const key = "sys:dock:" + type;
            const t = {
                name: key, kind: "native", surfaces: new Set(["dock"]),
                titles: new Set(), disp: this._nativeDisp(key, el)
            };
            nativeArr.push(finish(t, this._nativeAutoKey(key, el)));
        });
        return pluginArr.concat(nativeArr);
    }

    /* ---------- 图标选择器 ---------- */

    _openPicker(name) {
        this._closePicker();
        const t = this._targets.find((x) => x.name === name);
        const disp = t ? t.disp : this._dispName(name);
        const ov = this.conf.overrides[name];
        const autoKey = t && t.autoKey ? t.autoKey : autoIconFor(name, this._dispName(name));
        const curKey = ov && ICONS[ov] ? ov : autoKey;
        const styleConf = { pack: this.conf.pack, stroke: this.conf.stroke, round: this.conf.round };

        // 统计其他已启用目标正在使用的图标（自动匹配 + 自定义），用于在已使用的格子上标红点
        const usedBy = new Map();
        (this._targets || []).forEach((x) => {
            if (!x || x.name === name || !this._isReplaced(x)) return;
            const k = x.key || x.autoKey;
            if (!k || !ICONS[k]) return;
            if (!usedBy.has(k)) usedBy.set(k, []);
            usedBy.get(k).push(String(x.disp || x.name));
        });
        const usedTip = (k) => {
            const arr = usedBy.get(k);
            if (!arr || !arr.length) return ICONS[k][0];
            const names = arr.slice(0, 4).map((s) => esc(s)).join("、") + (arr.length > 4 ? ` 等 ${arr.length} 项` : "");
            return `${ICONS[k][0]} · 已被 ${names} 使用`;
        };

        const el = document.createElement("div");
        el.className = "swc-iu-picker";
        el.innerHTML = `
            <div class="swc-iu-picker__mask" data-close="1"></div>
            <div class="swc-iu-picker__box" role="dialog" aria-label="选择图标">
                <div class="swc-iu-picker__head">
                    <div>
                        <div class="swc-iu-picker__t">给「${esc(disp)}」选图标</div>
                        <div class="swc-iu-picker__s"><span>${PACK_LABEL[this.conf.pack] || PACK_LABEL.line} · 共 ${ICON_KEYS.length} 个${ov && ICONS[ov] ? " · 当前为自定义" : " · 当前为自动匹配"}</span><span class="swc-iu-picker__lg"><i aria-hidden="true"></i>红点 = 已被其他项使用</span></div>
                    </div>
                    <button type="button" class="swc-iu-x" data-close="1" aria-label="关闭"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="fill:none;stroke:currentColor" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
                </div>
                <div class="swc-iu-picker__bar">
                    <button type="button" class="swc-iu-auto" data-auto="1"${ov ? "" : " disabled"}>恢复自动匹配（${ICONS[autoKey] ? ICONS[autoKey][0] : "方块"}）</button>
                    <span class="swc-iu-picker__cur">当前生效：${ICONS[curKey] ? ICONS[curKey][0] : "—"}</span>
                </div>
                <div class="swc-iu-pg">
                    ${ICON_KEYS.map((k) => `<button type="button" class="swc-iu-ic${k === curKey ? " is-on" : ""}${usedBy.has(k) ? " has-used" : ""}" data-key="${k}" title="${usedTip(k)}"><i class="swc-iu-ig">${iconSvg(k, styleConf)}${usedBy.has(k) ? `<i class="swc-iu-used" aria-hidden="true"></i>` : ""}</i><span>${ICONS[k][0]}</span></button>`).join("")}
                </div>
            </div>`;
        document.body.appendChild(el);
        this._picker = el;

        el.addEventListener("click", (ev) => {
            const hit = ev.target.closest ? ev.target.closest("[data-close],[data-auto],[data-key]") : null;
            if (!hit || !el.contains(hit)) return;
            if (hit.hasAttribute("data-close")) {
                this._closePicker();
                return;
            }
            if (hit.hasAttribute("data-auto")) {
                delete this.conf.overrides[name];
                this.commit();
                this._openPicker(name);
                return;
            }
            const key = hit.getAttribute("data-key");
            if (key && ICONS[key]) {
                this.conf.overrides[name] = key;
                this.commit();
                this._closePicker();
            }
        });
    }

    _closePicker() {
        if (this._picker) {
            this._picker.remove();
            this._picker = null;
        }
    }
}

SwcIconUnify.ICONS = ICONS;
SwcIconUnify.SOLID_ICONS = SOLID_ICONS;
SwcIconUnify.ICON_STYLES = ICON_STYLES;
SwcIconUnify.PACKS = PACKS;
SwcIconUnify.autoIconFor = autoIconFor;
SwcIconUnify.iconSvg = iconSvg;

module.exports = SwcIconUnify;