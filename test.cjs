const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/index.html','utf8').match(/<script id="engine">([\s\S]*?)<\/script>/)[1];
const ctx=vm.createContext({});vm.runInContext(source+';globalThis.VM=VM;',ctx);
function run(s,opts){let x=new ctx.VM(s,opts);while(!x.done)x.step();return x}
const tests=[
["sum",()=>assert.equal(run("s = 0\ni を 1 から 10 まで 1 ずつ増やしながら繰り返す:\n    s = s+i\n表示する(s)").out,"55\n")],
["if/else",()=>assert.equal(run("x=0\nもし x>0 ならば:\n    表示する(1)\nそうでなくもし x==0 ならば:\n    表示する(2)\nそうでなければ:\n    表示する(3)").out,"2\n")],
["else",()=>assert.equal(run("もし 1==2 ならば:\n    表示する(1)\nそうでなければ:\n    表示する(3)").out,"3\n")],
["while",()=>assert.equal(run("n=3\nn>0 の間繰り返す:\n    n=n-1\n表示する(n)").out,"0\n")],
["descending",()=>assert.equal(run("i を 3 から 1 まで 1 ずつ減らしながら繰り返す:\n    表示する(i)").out,"3\n2\n1\n")],
["2d arrays",()=>assert.equal(run("A=[[1,2],[3,4]]\nA[1,0]=9\n表示する(A[1,0])").out,"9\n")],
["base1",()=>assert.equal(run("A=[7,8]\n表示する(A[1])",{base:1}).out,"7\n")],
["operators",()=>assert.equal(run("表示する(2**3**2,\",\",7÷3,\",\",7%3,\",\",not 1==2 and true)").out,"512,2,1,true\n")],
["input",()=>assert.equal(run("x=【外部からの入力】\n表示する(x+1)",{inputs:["8"]}).out,"9\n")],
["old notation",()=>assert.equal(run("x ← 4\nx と「個」を表示する").out,"4個\n")],
["printed notation",()=>assert.equal(run("(1) n=2\n(2) n>0 の間繰り返す:\n(3) ⎿n=n-1\n(4) 表示する(n)").out,"0\n")],
["function",()=>assert.equal(run("関数 twice(x):\n    x*2 を返す\n表示する(twice(4))").out,"8\n")],
["fill",()=>assert.equal(run("A=配列(3)\nAのすべての値を5にする\n表示する(A)").out,"[5,5,5]\n")],
["bad index",()=>assert.throws(()=>run("A=[2]\n表示する(A[1])"),/範囲外/)],
["undefined",()=>assert.throws(()=>run("表示する(x)"),/未定義/)],
["division zero",()=>assert.throws(()=>run("表示する(1/0)"),/0で除算/)],
["injection",()=>assert.throws(()=>run("alert(1)"),/未定義/)],
["limit",()=>assert.throws(()=>run("1==1 の間繰り返す:\n    x=1"),/実行上限/)],
["syntax",()=>assert.throws(()=>run("x = (1+2"),/必要/)]
];let passed=0;for(let [name,f] of tests){try{f();console.log("PASS",name);passed++}catch(e){console.error("FAIL",name,e.message);process.exitCode=1}}console.log(passed+"/"+tests.length,"passed");
