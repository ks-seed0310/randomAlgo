class ErrorCtrl{
    static _sys_throw(type,msg){
        throw new type(msg)
    }
    static get throw(){
        const _=(t,msg)=>ErrorCtrl._sys_throw(t,msg)
        return {
            error:s=>_(Error,s),
            type:s=>_(TypeError,s),
            range:s=>_(RangeError,s),
            syntax:s=>_(SyntaxError,s),
        }
    }
}
class CodeTools{
    static orplus(mainValue,...checkIndex){
        return checkIndex.some(v=>v==mainValue)
    }
    static orplus2(mainValue,...checkIndex){
        return checkIndex.some(v=>v===mainValue)
    }
    static norplus(mainValue,...checkIndex){
        return !CodeTools.orplus(mainValue,...checkIndex)
    }
    static norplus2(mainValue,...checkIndex){
        return !CodeTools.orplus2(mainValue,...checkIndex)
    }
    static andplus(mainValue,...checkIndex){
        return checkIndex.every(v=>v==mainValue)
    }
    static andplus2(mainValue,...checkIndex){
        return checkIndex.every(v=>v===mainValue)
    }
    static nandplus(mainValue,...checkIndex){
        return !CodeTools.andplus(mainValue,...checkIndex)
    }
    static nandplus2(mainValue,...checkIndex){
        return !CodeTools.andplus2(mainValue,...checkIndex)
    }
}
class SeedValues{
    #main=null
    #strict=null
    #mode=null
    #g(t,l){//generate
        this.#main=new t(l)
    }
    #m(m,l){//modeSelectGenerate
            if (m==="number-all"){this.#g(Array,l)}
        else if (m==="unsigned-8"){this.#g(Uint8Array,l)}
        else if (m==="unsigned-16"){this.#g(Uint16Array,l)}
        else if (m==="unsigned-32"){this.#g(Uint32Array,l)}
        else if (m==="unsigned-64"){this.#g(BigUint64Array,l)}
        else if (m==="signed-8"){this.#g(Int8Array,l)}
        else if (m==="signed-16"){this.#g(Int16Array,l)}
        else if (m==="signed-32"){this.#g(Int32Array,l)}
        else if (m==="signed-64"){this.#g(BigInt64Array,l)}
        else if (m==="float-16"){this.#g(Float16Array,l)}
        else if (m==="float-32"){this.#g(Float32Array,l)}
        else if (m==="float-64"){this.#g(Float64Array,l)}
        else return false
        this.#mode=m
        return true
    }
    static get SEED_TYPE_LIST(){
        return ["number-all","unsigned-8","unsigned-16","unsigned-32","unsigned-64","signed-8","signed-16","signed-32","signed-64","float-16","float-32","float-64"]
    }
    #vset(i,v){
        if (CodeTools.norplus2(typeof v,"number","bigint")){
            if (this.#strict){
                ErrorCtrl.throw.type("You're input data is this mode not supported type.\nSupport: <number|bigint>\nYou're input: "+typeof v)
            }
            return false
        }
        if (CodeTools.orplus2(this.#mode,"unsigned-64","signed-64")){
            this.#main[i]=BigInt(v)
        }else{
            this.#main[i]=Number(v)
        }
        return true
    }
    #vdef(){
        const m=this.#main
        for (let i=0;i<m.length;i++){
            Object.defineProperty(this,i,{
                "get":function(){return m[i]},
                "set":function(v){return this.#vset(i,v)},
            })
        }
    }
    #tdef(data,self){
        if (CodeTools.orplus2(data.dataType,"get","set")){
            Object.defineProperty(self,data.name,{
                [data.dataType]:data.data
            })
        }else{
            self[data.name]=data.data
        }
    }
    at(index){return this.#main.at(index)}
    get buffer(){return this.#main.buffer}
    get byteLength(){return this.#main.byteLength}
    get byteOffset(){return this.#main.byteOffset}
    get BYTES_PER_ELEMENT(){return this.#main.BYTES_PER_ELEMENT}
    get dataConstructor(){return this.#main.constructor}
    entries(){return this.#main.entries()}
    getDataClone(){return structuredClone(this.#main)}
    toString(){return JSON.stringify([...this.#main])}
    constructor({m,l,s=[],strict=true,d=[]}){ //mode,length,setarray,strict,defaultValue
        const n=v=>{const nv=Number(v);return (typeof(nv)==="number"&&!isNaN(nv))?nv:ErrorCtrl.throw.type("Length Type is number or Number(any)->number Only.")}
        this.#strict=!!strict;
        const o={
            m:m.toLowerCase(),
            l:n(l),
            a:Array.from(s),
            d:Array.from(d),
        }
        this.#m(o.m,o.l)
        for (let i=0;i<o.d.length;i++){
            this.#vset(i,o.d[i])
        }
        this.#vdef()
        o.a.forEach(v=>this.#tdef(v,this))
    }
    static create(mode,length,strict,defaultValue){
        return new SeedValues({m:mode,l:length,strict:strict,d:defaultValue})
    }
    static originalSetCreate(mode,length,setarr,strict,defaultValue){
        return new SeedValues({m:mode,l:length,s:setarr,strict:strict,d:defaultValue})
    }
}
class SeedObject{
    #main=null
    constructor(length=0,mode="unsigned-32",array=[]){
        const n=v=>{const nv=Number(v);return (typeof(nv)==="number"&&!isNaN(nv))?nv:ErrorCtrl.throw.type("Length Type is number or Number(any)->number Only.")}
        const a=Array.from(array)
        const m=mode.toLowerCase()
        const l=n(length)
        const top=this;
        this.#main=SeedValues.originalSetCreate(m,l,[
            {name:"main",dataType:"get",data:()=>top},
        ])
        return this.#main
    }
    static argsCreate(length,mode,...args){
        return new SeedObject(length,mode,[...args])
    }
    static get SEED_TYPE_LIST(){
        return SeedValues.SEED_TYPE_LIST
    }
    static get INSTANCE_CREATE_DEFAULT_VALUE(){
        return {length:0,mode:"unsigned-32",array:[]}
    }
    values(){return this.#main}
}
class Random2{
    #state={
        v1:null,
        v2:null,
        v3:null,
        v4:null,
        v5:null,
        v6:null,
        v7:null,
        v8:null
    }
    #parse_defval(defval){
        if(defval==undefined)return Array(8).fill(null)
        const s=v=>typeof v==="number"?v:0;
        const re=[]
        if (Array.isArray(defval)||defval instanceof SeedValues){
            for (let i=0;i<8;i++){
                re[i]=s(defval[i])
            }
        }else if (defval instanceof SeedObject){
            const defvalues=defval.values()
            for (let i=0;i<8;i++){
                re[i]=s(defvalues[i])
            }
        }else{
            re[0]=s(defval.v1)
            re[1]=s(defval.v2)
            re[2]=s(defval.v3)
            re[3]=s(defval.v4)
            re[4]=s(defval.v5)
            re[5]=s(defval.v6)
            re[6]=s(defval.v7)
            re[7]=s(defval.v8)
        }
        return re
    }
    constructor(seedObject){
        const st=this.#state
        const d=this.#parse_defval(seedObject)
        st.v1=d[0]??(Date.now())>>>0
        st.v2=d[1]??(Date.now()*(performance.now()+Math.E))>>>0
        st.v3=d[2]??crypto.getRandomValues(new Uint32Array(1))[0]
        st.v4=d[3]??((((((performance?.memory?.usedJSHeapSize??0)+performance.now())^0xaaaaaaaa))<<12)^crypto.getRandomValues(new Uint16Array(1))[0])>>>0
        st.v5=d[4]??((~Date.now())^Math.floor(Math.random()*0xffff))>>>0
        st.v6=d[5]??((~Date.now())*(performance.now()+Math.PI))>>>0
        st.v7=d[6]??crypto.getRandomValues(new Uint32Array(1))[0]
        st.v8=d[7]??((((((~(performance?.memory?.usedJSHeapSize??0))+performance.now())^0xaaaaaaaa))>>>8)^crypto.getRandomValues(new Uint16Array(1))[0]^(((~performance.now())&0xFFFF)<<24))>>>0
    }
    static async instanceRagCreate(power=1,modeIsMath=true){
        const t=modeIsMath?Math.random():crypto.getRandomValues(new Uint32Array(1))[0]/4294967296
        const t2=t*power
        await new Promise(r=>setTimeout(r,t2))
        return new Random2()
    }
    random1(){return this.#random1Background()}
    random1Float(){return this.#random1Background()/4294967296}
    random1_fixed(seedObject,update=false){return this.#random1Background(seedObject,update)}
    random1Float_fixed(seedObject,update=false){return this.#random1Background(seedObject,update)/4294967296}
    random1_slow(loopCount){
        let now=0
        const il=Number(loopCount)
        if (isNaN(il)){ErrorCtrl.throw.type("Length Type is number or Number(any)->number Only.")}
        for (let i=0;i<il;i++){
            now^=this.#random1Background()
        }
        return now
    }
    random1Float_slow(loopCount){
        return this.random1_slow(loopCount)/4294967296
    }
    #random1Background(so,update=true){
        const st=this.#parse_defval(so)
        const cs=(v,s)=>(v<<s)|(v>>>(32-s));
        const im=(x,y)=>Math.imul(x,y|1); //even,even->even even,odd->even odd,even->odd odd,odd->odd
        const sy=(x,y)=>im(x,y)^im(y,x); //even,even->even even,odd->odd odd,even->odd odd,odd->0
        const [v1=0,v2=0,v3=0,v4=0,v5=0,v6=0,v7=0,v8=0]=st.some(x=>x==null)?this.#parse_defval(this.#state):st;
        const nv1=(v1+v2+v3+v4+v5+v6+v7+v8)^(v1^v2^v3^v4^v5^v6^v7^v8)^(v1<<19)^(v2<<17)^(v3<<13)^(v4<<11)^(v5<<7)^(v6<<5)^(v7<<3)^(v8<<2)^0x6a09e667
        const nv2=im(v1,v2)^im(v3,v4)^im(v5,v6)^im(v7,v8)^(v1>>>2)^(v2>>>3)^(v3>>>5)^(v4>>>7)^(v5>>>11)^(v6>>>13)^(v7>>>17)^(v8>>>19)^0xbb67ae85
        const nv3=cs(v1+v3,5)^cs(v2+v4,11)^cs(v5+v7,17)^cs(v6+v8,23)+cs(im(v1,v3),7)^cs(im(v2,v4),13)^cs(im(v5,v7),19)^cs(im(v6,v8),29)^0x3c6ef372
        const nv4=cs(im(v1,v5)^im(v2,v6)^im(v3,v7)^im(v4,v8)^cs(v1+v2+v3+v4+v5+v6+v7+v8,11)^cs((v1>>>7)^(v2>>>7)^(v3>>>7)^(v4>>>7)^(v5>>>7)^(v6>>>7)^(v7>>>7)^(v8>>>7),13),19)^0xa54ff53a
        const nv5=cs(im(cs(v1^v8,7)^cs(v2^v7,13)^cs(v3^v6,19)^cs(v4^v5,29),cs(im(v1+v2+v3+v4+v5+v6+v7+v8,v1^v2^v3^v4^v5^v6^v7^v8),v1&0x0f)>>>(v2&0x0f)),v3&0x0f)^(v1>>>29)^(v2>>>27)^(v3>>>25)^(v4>>>23)^(v5>>>21)^(v6>>>19)^(v7>>>17)^(v8>>>15)^0x510e527f
        const nv6=cs(cs((v1>>>7)^(v2>>>9)^(v3>>>11)^(v4>>>13)^(v5>>>15)^(v6>>>17)^(v7>>>19)^(v8>>>21),v4&0x0f)^cs((v1<<(32-7+4))^(v2<<(32-9+4))^(v3<<(32-11+4))^(v4<<(32-13+4))^(v5<<(32-15+4))^(v6<<(32-17+4))^(v7<<(32-19+4))^(v8<<(32-21+4)),v5&0x0f),v6&0x0f)^0x9b05688c
        const nv7=cs(cs(im(v1+v2,v3+v4)^im(v1+v3,v2+v4)^im(v1+v4,v2+v3),v7&0x0f)^cs(im(v5+v6,(v7+v8)|1)^im(v5+v7,(v6+v8)|1)^im(v5+v8,(v6+v7)|1),v8&0x0f),23)^0x1f83d9ab
        const nv8=cs(im(v1+v3+v5+v7,(v2+v4+v6+v8)|1)^im(v5+v6+v7+v8,(v1+v2+v3+v4)|1)^cs(v1^v3^v5^v7,13)^cs(v2^v4^v6^v8,17)^(v1+v2+v3+v4+v5+v6+v7+v8)^((v1>>>25)+(v2>>>24)+(v3>>>23)+(v4>>>22)+(v5>>>21)+(v6>>>20)+(v7>>>19)+(v8>>>18)),23)^0x5be0cd19
        if (update){
            this.#state.v1=nv1
            this.#state.v2=nv2
            this.#state.v3=nv3
            this.#state.v4=nv4
            this.#state.v5=nv5
            this.#state.v6=nv6
            this.#state.v7=nv7
            this.#state.v8=nv8
        }

        let g32=0xaaaaaaaa
        g32^=cs(cs((nv1+nv2)^nv3^nv4,11)^cs((nv1+nv3)^nv2^nv4,13)^cs((nv1+nv4)^nv2^nv3,15),17)
        g32^=(nv1>>>5)^(nv2>>>7)^(nv3>>>11)^(nv4>>>13)^(nv5>>>17)^(nv6>>>19)^(nv7>>>23)^(nv8>>>29)
        g32^=sy(nv1,nv5)^sy(nv2,nv6)^sy(nv3,nv7)^sy(nv4,nv8)
        g32^=im(nv1+nv2+nv3+nv4+nv5+nv6+nv7+nv8,nv1^nv2^nv3^nv4^nv5^nv6^nv7^nv8)>>>13
        g32^=cs(nv1+nv2+nv3+nv4+nv5+nv6+nv7+nv8,g32&0x0f)
        g32^=g32>>>23
        g32^=g32<<11
        g32^=g32>>>13
        g32^=g32<<19
        g32^=0xcbbb9d5d
        g32^=im(nv1,0x629a292a)^im(nv2,0x9159015a)^im(nv3,0x152fecd8)^im(nv4,0x67332667)^im(nv5,0x8eb44a87)^im(nv6,0xdb0c2e0d)^im(nv7,0x47b5481d)^im(nv8,0xae5f9156)
        g32^=g32>>>31
        g32^=g32<<2
        g32^=g32>>>23
        g32^=g32<<5
        g32^=g32>>>17
        g32^=g32<<11
        g32^=g32>>>11
        g32^=g32<<17
        return g32>>>0
    }
    seedUpdate(){
        const st=this.#state
        const d=[]
        st.v1^=d[0]??(Date.now())>>>0
        st.v2^=d[1]??(Date.now()*(performance.now()+Math.E))>>>0
        st.v3^=d[2]??crypto.getRandomValues(new Uint32Array(1))[0]
        st.v4^=d[3]??((((((performance?.memory?.usedJSHeapSize??0)+performance.now())^0xaaaaaaaa))<<12)^crypto.getRandomValues(new Uint16Array(1))[0])>>>0
        st.v5^=d[4]??((~Date.now())^Math.floor(Math.random()*0xffff))>>>0
        st.v6^=d[5]??((~Date.now())*(performance.now()+Math.PI))>>>0
        st.v7^=d[6]??crypto.getRandomValues(new Uint32Array(1))[0]
        st.v8^=d[7]??((((((~(performance?.memory?.usedJSHeapSize??0))+performance.now())^0xaaaaaaaa))>>>8)^crypto.getRandomValues(new Uint16Array(1))[0]^(((~performance.now())&0xFFFF)<<24))>>>0
    }
}
// ※ここに Random2 クラス（および必要な依存クラス）を定義または import してください

const r = new Random2();
const CHUNK_SIZE = 32768; // 32768個 × 4バイト = 128KB 単位でまとめて送信
const arr = new Uint32Array(CHUNK_SIZE);
const buf = Buffer.from(arr.buffer); // arr と同じメモリ領域を共有（コピー不要で超高速）

function runLoop() {
    let canContinue = true;

    while (canContinue) {
        // 1. 配列いっぱいに乱数を生成して詰める
        for (let i = 0; i < CHUNK_SIZE; i++) {
            arr[i] = r.random1();
        }
        // 2. 128KB分をまとめて標準出力へ書き込む（満杯なら false が返る）
        canContinue = process.stdout.write(buf);
    }

    // パイプが一時的に満杯になったら、空きが出る（drain）まで待機してから再開
    process.stdout.once('drain', runLoop);
}

// dieharder が全テストを終えてパイプを閉じたときの終了処理
process.stdout.on('error', (err) => {
    if (err.code === 'EPIPE' || err.code === 'EINVAL') {
        process.exit(0);
    }
    throw err;
});

process.on('SIGPIPE', () => process.exit(0));

runLoop();
