/**
 * الأيقونات — الملف الوحيد الذي يستورد من `lucide-react`.
 *
 * قاعدة صارمة: كل المكوّنات تستورد من هنا (`@/shared/icons`)،
 * لا من `lucide-react` مباشرة — تبديل مجموعة الأيقونات يجب أن يكون
 * تغييرًا في هذا الملف وحده.
 *
 * - استيرادات مسمّاة فقط (tree-shaken)؛ لا استيراد للمكتبة كاملة.
 * - كل الأيقونات ترث `currentColor`؛ لا تعبئة ملوّنة خام.
 * - الأيقونات الاتجاهية (أسهم، شيفرون، تراجع، إرسال) تنعكس في RTL:
 *   أضف الصنف `iconFlipClass` (`icon-flip-rtl`) عند استخدامها.
 *   أيقونات الوسائط (تشغيل/إيقاف/تخطٍّ) والشعارات لا تنعكس أبدًا.
 * - أيقونة بلا نص مرافق يجب أن تحمل `aria-label` من i18n؛
 *   الأيقونة الزخرفية تحمل `aria-hidden="true"`.
 */
import type { LucideIcon } from 'lucide-react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  AudioLines,
  Bell,
  BookMarked,
  BookOpen,
  Bookmark,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsLeft,
  ChevronsRight,
  CircleAlert,
  CircleCheck,
  CirclePlay,
  CircleX,
  Clock,
  CloudSun,
  Download,
  Eye,
  EyeOff,
  FileText,
  Gauge,
  Globe,
  GripVertical,
  Heart,
  History,
  Home,
  Hourglass,
  Info,
  Languages,
  ListFilter,
  ListMusic,
  LoaderCircle,
  LogOut,
  MapPin,
  Menu,
  Mic,
  Minus,
  Moon,
  MoonStar,
  Palette,
  PanelLeft,
  Pause,
  Play,
  Plus,
  Radio,
  Redo2,
  RefreshCw,
  Repeat,
  RotateCcw,
  Save,
  Search,
  Send,
  Settings,
  Share2,
  SkipBack,
  SkipForward,
  Sparkles,
  Square,
  Star,
  Sun,
  SunDim,
  Timer,
  Trash2,
  TriangleAlert,
  Undo2,
  User,
  Volume,
  Volume1,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';

/** نوع أيقونة Lucide — للاستخدام في props تقبل أيقونة. */
export type { LucideIcon };

/** الصنف الذي يعكس الأيقونة الاتجاهية في RTL (معرَّف في `tokens.css`). */
export const iconFlipClass = 'icon-flip-rtl';

/** أسهم وشيفرون — اتجاهية: استخدم معها `iconFlipClass`. */
export {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsLeft,
  ChevronsRight,
  Redo2,
  Send,
  Undo2,
};

/** وسائط — لا تنعكس في RTL أبدًا. */
export {
  AudioLines,
  CirclePlay,
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Square,
  Volume,
  Volume1,
  Volume2,
  VolumeX,
};

/** تنقّل وواجهة عامة. */
export {
  Bell,
  BookMarked,
  BookOpen,
  Bookmark,
  CalendarDays,
  Check,
  Clock,
  CloudSun,
  Download,
  Eye,
  EyeOff,
  FileText,
  Gauge,
  Globe,
  GripVertical,
  Heart,
  History,
  Home,
  Hourglass,
  Info,
  Languages,
  ListFilter,
  ListMusic,
  LoaderCircle,
  LogOut,
  MapPin,
  Menu,
  Mic,
  Minus,
  Moon,
  MoonStar,
  Palette,
  PanelLeft,
  Plus,
  Radio,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Settings,
  Share2,
  Sparkles,
  Star,
  Sun,
  SunDim,
  Timer,
  Trash2,
  User,
  Wifi,
  WifiOff,
  X,
};

/** حالات وتنبيهات. */
export { CircleAlert, CircleCheck, CircleX, TriangleAlert };
