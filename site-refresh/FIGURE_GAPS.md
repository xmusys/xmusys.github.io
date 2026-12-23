# 仍需论文内代表图的条目

目前 72 篇论文中 51 篇已实际配置真实配图（会议 30、期刊 21）。下面列出仍未配置的 20 篇，另有 Proteus 按实验室原要求保持不公开。待授权图、备选图、演示稿和访问验证页不计入已发布数量。

可以只提供一张允许在官网公开的系统架构图、流程图或代表性结果图，不必公开整篇论文。图需对应下面的准确题名；会议版与期刊版请分别提供。

本轮已查 DOI / Crossref、OpenAlex 开放副本、导师及共同作者公开出版目录、arXiv 和相关公开代码仓库。出版社请求被拒绝不等于论文不存在，也不代表作者不能提供自己的稿件。以下仅说明本次未能取得可用图源的原因。

本轮已完成：实验室明确确认三张指定主图可在官网展示后，接入 C22（CAGC，Figure 4，PDF 第 4 页）、C40（GEM，Figure 7，PDF 第 5 页，FAST 2027 预出版稿）与 J19（RackCU 期刊版，Figure 4，PDF 第 6 页）。原 ID、准确题名、会议/期刊版本及图像哈希已核对，保留图号、出处和版权/作者署名。原有 48 张真实图未覆盖；临时附件及私有审阅记录仍在 Git 忽略目录，完整 PDF 不上传。

## 会议论文：12 篇

| 原 ID | 完整题名 | 本轮未取得图源的原因 |
| --- | --- | --- |
| C42 | LogCache: TTL-Aware Log-Structured Caching for Small Key-Value Objects. | 未找到公开全文；相关公开仓库 README 的论文链接实际返回 404。 |
| C41 | Chisa: Dynamic Logical Way Partitioning for Efficient Caching in Sparse Accelerators. | 官方会议页与演示稿链接可访问；PPTX 不是已核验的论文原图，未采用。仍需论文图及展示许可。 |
| C39 | Breaking Barriers in Atomic Scaling: A Hardware-Software-Collaborated Framework to Deconstruct RDMA Atomic. | 全文请求返回 418；没有使用访问验证页或其他论文的图。 |
| C38 | Pulse: Fine-Grained Hierarchical Hashing Index for Disaggregated Memory. | 全文请求返回 418；没有使用访问验证页或其他论文的图。 |
| C37 | Predicting DRAM Failures at Scale: A Two-Stage Approach for Heterogeneous Systems. | 全文请求返回 418；没有使用访问验证页或其他论文的图。 |
| C36 | MetoHash: A Memory-Efficient and Traffic-Optimized Hashing Index on Hybrid PMem-DRAM Memories. | 全文请求返回 403；没有使用访问验证页或其他论文的图。 |
| C35 | AC-Cache: A Memory-Efficient Caching System for Small Objects via Exploiting Access Correlations. | 全文请求返回 403；没有使用访问验证页或其他论文的图。 |
| C34 | ChameleonEC: Exploiting Tunability of Erasure Coding for Low-Interference Repair. | 全文请求返回 418；没有使用访问验证页或其他论文的图。 公开代码仓库没有可确认的论文全文。 |
| C31 | ZUFS: Enhancing Stability and Endurance in Mobile Devices with Integrated Zoned Namespaces in Universal Flash Storage. | 全文请求返回 418；没有使用访问验证页或其他论文的图。 |
| C30 | Mitigating Write Disturbance in Non-Volatile Memory via Coupling Machine Learning with Out-of-Place Updates. | 全文请求返回 418；没有使用访问验证页或其他论文的图。 |
| C29 | CCFlash: A Correlation-Aware Compression Approach in Flash Memory. | 全文请求返回 403；没有使用访问验证页或其他论文的图。 |
| C23 | When Delta Sync Meets Message-Locked Encryption: a Feature-based Delta Sync Scheme for Encrypted Cloud Storage. | 全文请求返回 418；没有使用访问验证页或其他论文的图。 |

## 期刊论文：8 篇

| 原 ID | 完整题名 | 本轮未取得图源的原因 |
| --- | --- | --- |
| J29 | FlexRT: Enabling Flexible and Efficient Redundancy Transitioning in Erasure-Coded Systems. | 全文请求返回 403；没有使用访问验证页或其他论文的图。 公开代码仓库没有可确认的论文全文。 |
| J28 | SRIndex: Bridging the Last Mile between Learned-Index Scalability and Workload Dynamics for Memory Pooling Systems. | 全文请求返回 403；没有使用访问验证页或其他论文的图。 公开代码仓库没有可确认的论文全文。 |
| J27 | Looking Back to Move Forward: Unveiling the Mysteries of HBM Errors to Predict Future Failures. | Figure 14（第 19 页）已有线索，但机构库新旧下载地址本轮均返回 403，没有取得可用图片。 |
| J26 | From In-Place Updates to Out-of-Place Selections: Reconsidering Write Disturbance in Non-Volatile Memory. | 全文请求返回 403；没有使用访问验证页或其他论文的图。 |
| J25 | TPRepair: Tree-Based Pipelined Repair in Clustered Storage Systems. | 全文请求返回 403；没有使用访问验证页或其他论文的图。 |
| J23 | Achieving Tunable Erasure Coding with Cluster-Aware Redundancy Transitioning. | 全文请求返回 403；没有使用访问验证页或其他论文的图。 |
| J22 | Relieving Write Disturbance for Phase Change Memory with RESET-Aware Data Encoding. | 全文请求返回 418；没有使用访问验证页或其他论文的图。 |
| J21 | FASTSync: a FAST Delta Sync Scheme for Encrypted Cloud Storage in High-Bandwidth Network Environments. | Figure 7（第 8 页）已有线索，但全文地址本轮仍返回 403；不能用 C23 会议论文的图替代，也未取得公开展示许可。 |

## 单独保留不公开

**J30 — Proteus: A Flexible-Granularity Cache for Tiered Memory Systems**：按此前明确要求，不公开论文正文、截图及论文内配图。若以后只允许公开某一张图，请再明确指定；本轮未擅自查找或上传稿件。

参考排版：MAC 论文页 <https://mac.xmu.edu.cn/papers.htm> 的左侧缩略图、右侧作者—题名—出处—链接的条目顺序。本网站保留会议在前、期刊在后及各类内部年份层级；没有把占位图计入真实论文图数量。
