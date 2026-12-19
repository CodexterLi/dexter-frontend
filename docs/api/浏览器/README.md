# 浏览器

> 调用方：访问站点的浏览器；本项目的客户端组件｜前缀：无｜鉴权：无，都能匿名调用

这个 Next 应用自己提供给浏览器的入口：页面、Server Function，以及对页面请求生效的 Proxy。现在没有 route handler（`src/app` 下没有 `route.ts`）。

## 约定

- Server Function 由 Next 生成的存根以 POST 请求调用，地址和标识由 Next 决定，不是稳定的 HTTP 路径；只有本项目的客户端代码 import 它们来调用。任何人都能构造这种请求，所以入参在服务端重新校验。
- Server Function 不抛异常，返回统一的结果对象，结构见 [01](01-页面与Server-Function.md#数据结构)。客户端把失败展开成异常交给 React Query。
- 页面和 Server Function 都没有鉴权：现在没有读会话的代码。

## 篇目

| 篇 | 内容 |
| --- | --- |
| [01-页面与Server-Function](01-页面与Server-Function.md) | 首页、Proxy 和模板域的两个 Server Function |
