export interface Demo {
  /** 作品唯一标识，只能用小写字母、数字和连字符，对应 public/demos/<slug>/ */
  slug: string;
  title: string;
  description: string;
  tags: string[];
  /** YYYY-MM-DD，列表按它倒序排列 */
  date: string;
  /** 相对 public/ 的封面路径；不填时自动生成占位封面 */
  cover?: string;
  /** 交互说明，显示在详情页 */
  controls?: string;
  sourceUrl?: string;
}

export const demos: Demo[] = [
  {
    slug: 'ai4s-workstation',
    title: 'AutoLab AI4S 高通量自动化合成工作站',
    description:
      '面向 AI for Science 的自动化实验室数字孪生：龙门机械臂在 10 个工位间完成固液投料、移液、振荡混匀、光反应/热反应和在线分析，由贝叶斯优化驱动“设计—合成—测试—学习”闭环，实时展示优化收敛曲线与产率热图。',
    tags: ['AI4S', '自动化实验室', '数字孪生'],
    date: '2026-12-08',
    cover: 'covers/ai4s-workstation.jpg',
    controls: '左键拖拽旋转，滚轮缩放，右键平移；点击设备或左侧列表查看详情',
  },
  {
    slug: 'crystal-knot',
    title: '流光扭结',
    description:
      '一个带有物理材质的环面扭结，使用环境贴图模拟玻璃与金属的反射效果，展示 three.js 的 PBR 材质与灯光表现。',
    tags: ['材质', '灯光', '示例'],
    date: '2026-12-01',
    cover: 'covers/crystal-knot.jpg',
    controls: '左键拖拽旋转，滚轮缩放，右键拖拽平移',
  },
  {
    slug: 'particle-wave',
    title: '粒子波浪',
    description:
      '由上万个粒子组成的起伏波面，波形在每一帧实时计算，颜色随高度渐变，展示大量顶点的动态更新。',
    tags: ['粒子', '动画', '示例'],
    date: '2026-12-08',
    cover: 'covers/particle-wave.jpg',
    controls: '左键拖拽旋转视角，滚轮缩放',
  },
];
