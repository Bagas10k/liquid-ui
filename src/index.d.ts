export type Scope = 'global'|`component:${string}`|`id:${string}`;
export type Theme = 'enterprise'|'crystal'|'obsidian'|'chromatic';
export type VisualPatch = Partial<{accent:string;surface:string;background:string;text:string;muted:string;border:string;radius:number;space:number;controlHeight:number;fontSize:number;shadow:number;durationMs:number;material:'solid'|'frost'|'tint'|'volume';motion:'off'|'quiet'|'normal'|'expressive';density:'compact'|'regular'|'spacious'}> & {[key:`optics.${string}`]:number|undefined};
export interface Config {schemaVersion?:1;theme?:Theme;overrides?:Record<Scope,VisualPatch>}
export interface Descriptor {id:string;type:string;el:HTMLElement}
export interface Store {snapshot():Config;resolve(d?:Partial<Descriptor>):{values:Record<string,string|number>;provenance:Record<string,string>};subscribe(fn:(config:Config)=>void):()=>void;patch(scope:Scope,patch:VisualPatch):void;reset(scope:Scope):void;setTheme(theme:Theme):void;replace(config:Config):void;undo():void;redo():void;export():string}
export interface Scheduler {schedule(key:unknown,task:()=>void|(()=>void)):void;remove(key:unknown):void;readonly metrics:{frames:number;taskCount:number;pending:number;lastMs:number};dispose():void}
export interface OpticalHandle {readonly tier:string;readonly backend:string;readonly tokens:Record<string,number>;readonly metrics:unknown;update(options:unknown):void;invalidate():void;destroy():void}
export interface App {root:HTMLElement;store:Store;scheduler:Scheduler;components():Descriptor[];registerComponent(id:string,d:Omit<Descriptor,'id'>):()=>void;scan():void;updateConfig(scope:Scope,patch:VisualPatch):void;subscribe(fn:(config:Config)=>void):()=>void;readonly diagnostics:string[];attachOptical(id:string,opts?:{source?:HTMLCanvasElement|HTMLImageElement|HTMLVideoElement;variant?:'clear'|'regular'|'opaque';tokens?:Record<string,number>;backendPreference?:'auto'|'webgl'|'canvas2d';theme?:'light'|'dark';adaptiveContrast?:boolean;onError?:(e:Error)=>void}):Promise<OpticalHandle>;dispose():void}
export function mount(root:HTMLElement,config?:Config,options?:{onDiagnostic?:(message:string)=>void}):App;
export function createStore(config?:Config):Store;
export function validateConfig(config?:Config):Config;
export function resolveConfig(config:Config,d?:Partial<Descriptor>):ReturnType<Store['resolve']>;
export function createScheduler(options?:{request?:(callback:FrameRequestCallback)=>number;cancel?:(id:number)=>void}):Scheduler;
export const themes:Readonly<Record<Theme,Record<string,string|number>>>;export const ranges:Readonly<Record<string,[number,number]>>;
export function icon(name:string,options?:{label?:string;doc?:Document}):SVGSVGElement;export const iconNames:readonly string[];
export const motionRecipes:readonly string[];export function mountMotion(el:HTMLElement,id:string,options?:{root?:HTMLElement}):{play():Animation|undefined;pause():void;seek(p:number):void;cancel():void;dispose():void};
export function mountDataTable<T extends {id:string|number}>(el:HTMLTableElement,options:{rows:T[];columns:{key:keyof T;label:string;numeric?:boolean;format?:(v:T[keyof T])=>string}[];pageSize?:number;onChange?:(s:{total:number;page:number;pages:number;selected:(string|number)[]})=>void}):{filter(query:string):void;setPage(page:number):void;clear():void;readonly selected:(string|number)[];dispose():void};
