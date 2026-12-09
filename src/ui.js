import { createIcons, Sun, Sunrise, Play, CirclePlay, Map as MapIcon, BookOpen, Gamepad2, Compass, Volume2, VolumeX, Monitor, Globe, X, School, House, Home, Utensils, Flag, Lock, Check, Sparkles, Users, Heart, Lightbulb, Star, Trophy, Bookmark, Backpack, Clock, Medal, Headphones, Menu, RotateCcw, Download, Coffee, Ticket, Search, Settings, Maximize, Printer, Plus, Minus, Languages, ChevronDown, Footprints, Music, Moon, MessageCircle, ShieldCheck, CircleHelp, CircleCheck, Circle, BookMarked, Pause, GraduationCap, TreePine, Hash, Hand, Smile, Leaf, Palette, Zap, Target, Volleyball, NotebookPen, Bus, MapPin, Plane, Brain, Puzzle, Clapperboard, FlaskConical, Dumbbell, Dog, FileSearch, GitBranch, ArrowUpRight, ScanSearch, CircleDot } from 'lucide';
const iconSet = { Sun,Sunrise,Play,CirclePlay,Map:MapIcon,BookOpen,Gamepad2,Compass,Volume2,VolumeX,Monitor,Globe,X,School,House,Home,Utensils,Flag,Lock,Check,Sparkles,Users,Heart,Lightbulb,Star,Trophy,Bookmark,Backpack,Clock,Medal,Headphones,Menu,RotateCcw,Download,Coffee,Ticket,Search,Settings,Maximize,Printer,Plus,Minus,Languages,ChevronDown,Footprints,Music,Moon,MessageCircle,ShieldCheck,CircleHelp,CircleCheck,Circle,BookMarked,Pause,GraduationCap,TreePine,Hash,Hand,Smile,Leaf,Palette,Zap,Target,Volleyball,NotebookPen,Bus,MapPin,Plane,Brain,Puzzle,Clapperboard,FlaskConical,Dumbbell,Dog,FileSearch,GitBranch,ArrowUpRight,ScanSearch, CircleDot };
export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
export const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export const icon = name => `<i data-lucide="${name}" class="icon" aria-hidden="true"></i>`;
export function icons() { createIcons({icons:iconSet,attrs:{class:'icon','stroke-width':1.8}}); }
export function avatar(index = 0, large = false) {
  const profiles = [['#dbfa70','zap'],['#a8b8ff','moon'],['#ffae70','music'],['#9bdfd4','compass'],['#e6b1dc','palette'],['#d5dbcf','target']];
  const [color, symbol] = profiles[Math.max(0, index) % profiles.length];
  return `<span class="avatar${large ? ' large' : ''}" style="background:${color};color:#101113" aria-hidden="true">${icon(symbol)}</span>`;
}
export function castAvatar(name) {
  const color = {Max:'#dbfa70',Matt:'#ff774e',Garrett:'#ffae70',Jonny:'#a8b8ff',Graham:'#9bdfd4'}[name] || '#c8ccd0';
  return `<span class="cast-avatar" style="--cast-color:${color}" aria-hidden="true">${name === 'Graham' ? icon('dog') : esc(name.slice(0,1))}</span>`;
}
export function pageTop(kicker, title, description, extra = '') {
  return `<div class="page-top"><div><div class="eyebrow">${esc(kicker)}</div><h1>${esc(title)}</h1><p>${esc(description)}</p></div>${extra}</div>`;
}
export const safeLink = value => { try { const url = new URL(value); return url.protocol === 'https:' ? esc(url.href) : '#'; } catch { return '#'; } };
