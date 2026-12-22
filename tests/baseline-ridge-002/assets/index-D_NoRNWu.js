(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const o of i)if(o.type==="childList")for(const r of o.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&n(r)}).observe(document,{childList:!0,subtree:!0});function e(i){const o={};return i.integrity&&(o.integrity=i.integrity),i.referrerPolicy&&(o.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?o.credentials="include":i.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function n(i){if(i.ep)return;i.ep=!0;const o=e(i);fetch(i.href,o)}})();/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const bl="170",fu=0,uc=1,pu=2,Qh=1,td=2,Xn=3,xi=0,Ke=1,De=2,fi=0,vs=1,dr=2,fc=3,pc=4,mu=5,Pi=100,gu=101,_u=102,xu=103,vu=104,yu=200,Mu=201,bu=202,Su=203,ya=204,Ma=205,wu=206,Eu=207,Tu=208,Au=209,Cu=210,Ru=211,Pu=212,Du=213,Lu=214,ba=0,Sa=1,wa=2,Ss=3,Ea=4,Ta=5,Aa=6,Ca=7,Sl=0,Iu=1,zu=2,pi=0,Uu=1,Nu=2,Fu=3,ed=4,Bu=5,Ou=6,ku=7,nd=300,ws=301,Es=302,Ra=303,Pa=304,br=306,Da=1e3,Ii=1001,La=1002,an=1003,Hu=1004,bo=1005,zn=1006,Pr=1007,zi=1008,Qn=1009,id=1010,sd=1011,lo=1012,wl=1013,Oi=1014,Un=1015,_o=1016,El=1017,Tl=1018,Ts=1020,od=35902,rd=1021,ad=1022,Tn=1023,ld=1024,cd=1025,ys=1026,As=1027,Al=1028,Cl=1029,hd=1030,Rl=1031,Pl=1033,Qo=33776,tr=33777,er=33778,nr=33779,Ia=35840,za=35841,Ua=35842,Na=35843,Fa=36196,Ba=37492,Oa=37496,ka=37808,Ha=37809,Va=37810,Ga=37811,Wa=37812,Xa=37813,Ya=37814,qa=37815,Za=37816,$a=37817,Ka=37818,Ja=37819,ja=37820,Qa=37821,ir=36492,tl=36494,el=36495,dd=36283,nl=36284,il=36285,sl=36286,Vu=3200,Gu=3201,ud=0,Wu=1,hi="",$e="srgb",Rs="srgb-linear",Sr="linear",le="srgb",Xi=7680,mc=519,Xu=512,Yu=513,qu=514,fd=515,Zu=516,$u=517,Ku=518,Ju=519,ol=35044,gc="300 es",Zn=2e3,ur=2001;class Ps{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const i=this._listeners[t];if(i!==void 0){const o=i.indexOf(e);o!==-1&&i.splice(o,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const n=this._listeners[t.type];if(n!==void 0){t.target=this;const i=n.slice(0);for(let o=0,r=i.length;o<r;o++)i[o].call(this,t);t.target=null}}}const Ne=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Dr=Math.PI/180,rl=180/Math.PI;function mi(){const s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ne[s&255]+Ne[s>>8&255]+Ne[s>>16&255]+Ne[s>>24&255]+"-"+Ne[t&255]+Ne[t>>8&255]+"-"+Ne[t>>16&15|64]+Ne[t>>24&255]+"-"+Ne[e&63|128]+Ne[e>>8&255]+"-"+Ne[e>>16&255]+Ne[e>>24&255]+Ne[n&255]+Ne[n>>8&255]+Ne[n>>16&255]+Ne[n>>24&255]).toLowerCase()}function ze(s,t,e){return Math.max(t,Math.min(e,s))}function ju(s,t){return(s%t+t)%t}function Lr(s,t,e){return(1-e)*s+e*t}function In(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function ce(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}class ut{constructor(t=0,e=0){ut.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(ze(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),i=Math.sin(e),o=this.x-t.x,r=this.y-t.y;return this.x=o*n-r*i+t.x,this.y=o*i+r*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ht{constructor(t,e,n,i,o,r,a,l,c){Ht.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,o,r,a,l,c)}set(t,e,n,i,o,r,a,l,c){const h=this.elements;return h[0]=t,h[1]=i,h[2]=a,h[3]=e,h[4]=o,h[5]=l,h[6]=n,h[7]=r,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,o=this.elements,r=n[0],a=n[3],l=n[6],c=n[1],h=n[4],d=n[7],u=n[2],f=n[5],p=n[8],_=i[0],g=i[3],m=i[6],x=i[1],y=i[4],v=i[7],L=i[2],E=i[5],T=i[8];return o[0]=r*_+a*x+l*L,o[3]=r*g+a*y+l*E,o[6]=r*m+a*v+l*T,o[1]=c*_+h*x+d*L,o[4]=c*g+h*y+d*E,o[7]=c*m+h*v+d*T,o[2]=u*_+f*x+p*L,o[5]=u*g+f*y+p*E,o[8]=u*m+f*v+p*T,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],i=t[2],o=t[3],r=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*r*h-e*a*c-n*o*h+n*a*l+i*o*c-i*r*l}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],o=t[3],r=t[4],a=t[5],l=t[6],c=t[7],h=t[8],d=h*r-a*c,u=a*l-h*o,f=c*o-r*l,p=e*d+n*u+i*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/p;return t[0]=d*_,t[1]=(i*c-h*n)*_,t[2]=(a*n-i*r)*_,t[3]=u*_,t[4]=(h*e-i*l)*_,t[5]=(i*o-a*e)*_,t[6]=f*_,t[7]=(n*l-c*e)*_,t[8]=(r*e-n*o)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,o,r,a){const l=Math.cos(o),c=Math.sin(o);return this.set(n*l,n*c,-n*(l*r+c*a)+r+t,-i*c,i*l,-i*(-c*r+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Ir.makeScale(t,e)),this}rotate(t){return this.premultiply(Ir.makeRotation(-t)),this}translate(t,e){return this.premultiply(Ir.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Ir=new Ht;function pd(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function fr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function Qu(){const s=fr("canvas");return s.style.display="block",s}const _c={};function Zs(s){s in _c||(_c[s]=!0,console.warn(s))}function tf(s,t,e){return new Promise(function(n,i){function o(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(o,e);break;default:n()}}setTimeout(o,e)})}function ef(s){const t=s.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function nf(s){const t=s.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const ne={enabled:!0,workingColorSpace:Rs,spaces:{},convert:function(s,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===le&&(s.r=Kn(s.r),s.g=Kn(s.g),s.b=Kn(s.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(s.applyMatrix3(this.spaces[t].toXYZ),s.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===le&&(s.r=Ms(s.r),s.g=Ms(s.g),s.b=Ms(s.b))),s},fromWorkingColorSpace:function(s,t){return this.convert(s,this.workingColorSpace,t)},toWorkingColorSpace:function(s,t){return this.convert(s,t,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===hi?Sr:this.spaces[s].transfer},getLuminanceCoefficients:function(s,t=this.workingColorSpace){return s.fromArray(this.spaces[t].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,t,e){return s.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}};function Kn(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Ms(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}const xc=[.64,.33,.3,.6,.15,.06],vc=[.2126,.7152,.0722],yc=[.3127,.329],Mc=new Ht().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),bc=new Ht().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);ne.define({[Rs]:{primaries:xc,whitePoint:yc,transfer:Sr,toXYZ:Mc,fromXYZ:bc,luminanceCoefficients:vc,workingColorSpaceConfig:{unpackColorSpace:$e},outputColorSpaceConfig:{drawingBufferColorSpace:$e}},[$e]:{primaries:xc,whitePoint:yc,transfer:le,toXYZ:Mc,fromXYZ:bc,luminanceCoefficients:vc,outputColorSpaceConfig:{drawingBufferColorSpace:$e}}});let Yi;class sf{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Yi===void 0&&(Yi=fr("canvas")),Yi.width=t.width,Yi.height=t.height;const n=Yi.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Yi}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=fr("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const i=n.getImageData(0,0,t.width,t.height),o=i.data;for(let r=0;r<o.length;r++)o[r]=Kn(o[r]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Kn(e[n]/255)*255):e[n]=Kn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let of=0;class md{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:of++}),this.uuid=mi(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let o;if(Array.isArray(i)){o=[];for(let r=0,a=i.length;r<a;r++)i[r].isDataTexture?o.push(zr(i[r].image)):o.push(zr(i[r]))}else o=zr(i);n.url=o}return e||(t.images[this.uuid]=n),n}}function zr(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?sf.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let rf=0;class He extends Ps{constructor(t=He.DEFAULT_IMAGE,e=He.DEFAULT_MAPPING,n=Ii,i=Ii,o=zn,r=zi,a=Tn,l=Qn,c=He.DEFAULT_ANISOTROPY,h=hi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:rf++}),this.uuid=mi(),this.name="",this.source=new md(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=o,this.minFilter=r,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new ut(0,0),this.repeat=new ut(1,1),this.center=new ut(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ht,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==nd)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Da:t.x=t.x-Math.floor(t.x);break;case Ii:t.x=t.x<0?0:1;break;case La:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Da:t.y=t.y-Math.floor(t.y);break;case Ii:t.y=t.y<0?0:1;break;case La:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}He.DEFAULT_IMAGE=null;He.DEFAULT_MAPPING=nd;He.DEFAULT_ANISOTROPY=1;class ye{constructor(t=0,e=0,n=0,i=1){ye.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,o=this.w,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i+r[12]*o,this.y=r[1]*e+r[5]*n+r[9]*i+r[13]*o,this.z=r[2]*e+r[6]*n+r[10]*i+r[14]*o,this.w=r[3]*e+r[7]*n+r[11]*i+r[15]*o,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,o;const l=t.elements,c=l[0],h=l[4],d=l[8],u=l[1],f=l[5],p=l[9],_=l[2],g=l[6],m=l[10];if(Math.abs(h-u)<.01&&Math.abs(d-_)<.01&&Math.abs(p-g)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+_)<.1&&Math.abs(p+g)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const y=(c+1)/2,v=(f+1)/2,L=(m+1)/2,E=(h+u)/4,T=(d+_)/4,P=(p+g)/4;return y>v&&y>L?y<.01?(n=0,i=.707106781,o=.707106781):(n=Math.sqrt(y),i=E/n,o=T/n):v>L?v<.01?(n=.707106781,i=0,o=.707106781):(i=Math.sqrt(v),n=E/i,o=P/i):L<.01?(n=.707106781,i=.707106781,o=0):(o=Math.sqrt(L),n=T/o,i=P/o),this.set(n,i,o,e),this}let x=Math.sqrt((g-p)*(g-p)+(d-_)*(d-_)+(u-h)*(u-h));return Math.abs(x)<.001&&(x=1),this.x=(g-p)/x,this.y=(d-_)/x,this.z=(u-h)/x,this.w=Math.acos((c+f+m-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class af extends Ps{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new ye(0,0,t,e),this.scissorTest=!1,this.viewport=new ye(0,0,t,e);const i={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:zn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const o=new He(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);o.flipY=!1,o.generateMipmaps=n.generateMipmaps,o.internalFormat=n.internalFormat,this.textures=[];const r=n.count;for(let a=0;a<r;a++)this.textures[a]=o.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,o=this.textures.length;i<o;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,i=t.textures.length;n<i;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new md(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class ki extends af{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class gd extends He{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=an,this.minFilter=an,this.wrapR=Ii,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class lf extends He{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=an,this.minFilter=an,this.wrapR=Ii,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class ln{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,o,r,a){let l=n[i+0],c=n[i+1],h=n[i+2],d=n[i+3];const u=o[r+0],f=o[r+1],p=o[r+2],_=o[r+3];if(a===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d;return}if(a===1){t[e+0]=u,t[e+1]=f,t[e+2]=p,t[e+3]=_;return}if(d!==_||l!==u||c!==f||h!==p){let g=1-a;const m=l*u+c*f+h*p+d*_,x=m>=0?1:-1,y=1-m*m;if(y>Number.EPSILON){const L=Math.sqrt(y),E=Math.atan2(L,m*x);g=Math.sin(g*E)/L,a=Math.sin(a*E)/L}const v=a*x;if(l=l*g+u*v,c=c*g+f*v,h=h*g+p*v,d=d*g+_*v,g===1-a){const L=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=L,c*=L,h*=L,d*=L}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,n,i,o,r){const a=n[i],l=n[i+1],c=n[i+2],h=n[i+3],d=o[r],u=o[r+1],f=o[r+2],p=o[r+3];return t[e]=a*p+h*d+l*f-c*u,t[e+1]=l*p+h*u+c*d-a*f,t[e+2]=c*p+h*f+a*u-l*d,t[e+3]=h*p-a*d-l*u-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,i=t._y,o=t._z,r=t._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(i/2),d=a(o/2),u=l(n/2),f=l(i/2),p=l(o/2);switch(r){case"XYZ":this._x=u*h*d+c*f*p,this._y=c*f*d-u*h*p,this._z=c*h*p+u*f*d,this._w=c*h*d-u*f*p;break;case"YXZ":this._x=u*h*d+c*f*p,this._y=c*f*d-u*h*p,this._z=c*h*p-u*f*d,this._w=c*h*d+u*f*p;break;case"ZXY":this._x=u*h*d-c*f*p,this._y=c*f*d+u*h*p,this._z=c*h*p+u*f*d,this._w=c*h*d-u*f*p;break;case"ZYX":this._x=u*h*d-c*f*p,this._y=c*f*d+u*h*p,this._z=c*h*p-u*f*d,this._w=c*h*d+u*f*p;break;case"YZX":this._x=u*h*d+c*f*p,this._y=c*f*d+u*h*p,this._z=c*h*p-u*f*d,this._w=c*h*d-u*f*p;break;case"XZY":this._x=u*h*d-c*f*p,this._y=c*f*d-u*h*p,this._z=c*h*p+u*f*d,this._w=c*h*d+u*f*p;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+r)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],i=e[4],o=e[8],r=e[1],a=e[5],l=e[9],c=e[2],h=e[6],d=e[10],u=n+a+d;if(u>0){const f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(h-l)*f,this._y=(o-c)*f,this._z=(r-i)*f}else if(n>a&&n>d){const f=2*Math.sqrt(1+n-a-d);this._w=(h-l)/f,this._x=.25*f,this._y=(i+r)/f,this._z=(o+c)/f}else if(a>d){const f=2*Math.sqrt(1+a-n-d);this._w=(o-c)/f,this._x=(i+r)/f,this._y=.25*f,this._z=(l+h)/f}else{const f=2*Math.sqrt(1+d-n-a);this._w=(r-i)/f,this._x=(o+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ze(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,i=t._y,o=t._z,r=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+r*a+i*c-o*l,this._y=i*h+r*l+o*a-n*c,this._z=o*h+r*c+n*l-i*a,this._w=r*h-n*a-i*l-o*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,i=this._y,o=this._z,r=this._w;let a=r*t._w+n*t._x+i*t._y+o*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=r,this._x=n,this._y=i,this._z=o,this;const l=1-a*a;if(l<=Number.EPSILON){const f=1-e;return this._w=f*r+e*this._w,this._x=f*n+e*this._x,this._y=f*i+e*this._y,this._z=f*o+e*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,a),d=Math.sin((1-e)*h)/c,u=Math.sin(e*h)/c;return this._w=r*d+this._w*u,this._x=n*d+this._x*u,this._y=i*d+this._y*u,this._z=o*d+this._z*u,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),o=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),o*Math.sin(e),o*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class A{constructor(t=0,e=0,n=0){A.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Sc.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Sc.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,i=this.z,o=t.elements;return this.x=o[0]*e+o[3]*n+o[6]*i,this.y=o[1]*e+o[4]*n+o[7]*i,this.z=o[2]*e+o[5]*n+o[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,o=t.elements,r=1/(o[3]*e+o[7]*n+o[11]*i+o[15]);return this.x=(o[0]*e+o[4]*n+o[8]*i+o[12])*r,this.y=(o[1]*e+o[5]*n+o[9]*i+o[13])*r,this.z=(o[2]*e+o[6]*n+o[10]*i+o[14])*r,this}applyQuaternion(t){const e=this.x,n=this.y,i=this.z,o=t.x,r=t.y,a=t.z,l=t.w,c=2*(r*i-a*n),h=2*(a*e-o*i),d=2*(o*n-r*e);return this.x=e+l*c+r*d-a*h,this.y=n+l*h+a*c-o*d,this.z=i+l*d+o*h-r*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,i=this.z,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*i,this.y=o[1]*e+o[5]*n+o[9]*i,this.z=o[2]*e+o[6]*n+o[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,i=t.y,o=t.z,r=e.x,a=e.y,l=e.z;return this.x=i*l-o*a,this.y=o*r-n*l,this.z=n*a-i*r,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Ur.copy(this).projectOnVector(t),this.sub(Ur)}reflect(t){return this.sub(Ur.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(ze(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Ur=new A,Sc=new ln;class Gi{constructor(t=new A(1/0,1/0,1/0),e=new A(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(bn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(bn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=bn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const o=n.getAttribute("position");if(e===!0&&o!==void 0&&t.isInstancedMesh!==!0)for(let r=0,a=o.count;r<a;r++)t.isMesh===!0?t.getVertexPosition(r,bn):bn.fromBufferAttribute(o,r),bn.applyMatrix4(t.matrixWorld),this.expandByPoint(bn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),So.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),So.copy(n.boundingBox)),So.applyMatrix4(t.matrixWorld),this.union(So)}const i=t.children;for(let o=0,r=i.length;o<r;o++)this.expandByObject(i[o],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,bn),bn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Us),wo.subVectors(this.max,Us),qi.subVectors(t.a,Us),Zi.subVectors(t.b,Us),$i.subVectors(t.c,Us),ni.subVectors(Zi,qi),ii.subVectors($i,Zi),Mi.subVectors(qi,$i);let e=[0,-ni.z,ni.y,0,-ii.z,ii.y,0,-Mi.z,Mi.y,ni.z,0,-ni.x,ii.z,0,-ii.x,Mi.z,0,-Mi.x,-ni.y,ni.x,0,-ii.y,ii.x,0,-Mi.y,Mi.x,0];return!Nr(e,qi,Zi,$i,wo)||(e=[1,0,0,0,1,0,0,0,1],!Nr(e,qi,Zi,$i,wo))?!1:(Eo.crossVectors(ni,ii),e=[Eo.x,Eo.y,Eo.z],Nr(e,qi,Zi,$i,wo))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,bn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(bn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(On[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),On[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),On[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),On[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),On[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),On[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),On[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),On[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(On),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const On=[new A,new A,new A,new A,new A,new A,new A,new A],bn=new A,So=new Gi,qi=new A,Zi=new A,$i=new A,ni=new A,ii=new A,Mi=new A,Us=new A,wo=new A,Eo=new A,bi=new A;function Nr(s,t,e,n,i){for(let o=0,r=s.length-3;o<=r;o+=3){bi.fromArray(s,o);const a=i.x*Math.abs(bi.x)+i.y*Math.abs(bi.y)+i.z*Math.abs(bi.z),l=t.dot(bi),c=e.dot(bi),h=n.dot(bi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}const cf=new Gi,Ns=new A,Fr=new A;class xo{constructor(t=new A,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):cf.setFromPoints(t).getCenter(n);let i=0;for(let o=0,r=t.length;o<r;o++)i=Math.max(i,n.distanceToSquared(t[o]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Ns.subVectors(t,this.center);const e=Ns.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(Ns,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Fr.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Ns.copy(t.center).add(Fr)),this.expandByPoint(Ns.copy(t.center).sub(Fr))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const kn=new A,Br=new A,To=new A,si=new A,Or=new A,Ao=new A,kr=new A;class hf{constructor(t=new A,e=new A(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,kn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=kn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(kn.copy(this.origin).addScaledVector(this.direction,e),kn.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){Br.copy(t).add(e).multiplyScalar(.5),To.copy(e).sub(t).normalize(),si.copy(this.origin).sub(Br);const o=t.distanceTo(e)*.5,r=-this.direction.dot(To),a=si.dot(this.direction),l=-si.dot(To),c=si.lengthSq(),h=Math.abs(1-r*r);let d,u,f,p;if(h>0)if(d=r*l-a,u=r*a-l,p=o*h,d>=0)if(u>=-p)if(u<=p){const _=1/h;d*=_,u*=_,f=d*(d+r*u+2*a)+u*(r*d+u+2*l)+c}else u=o,d=Math.max(0,-(r*u+a)),f=-d*d+u*(u+2*l)+c;else u=-o,d=Math.max(0,-(r*u+a)),f=-d*d+u*(u+2*l)+c;else u<=-p?(d=Math.max(0,-(-r*o+a)),u=d>0?-o:Math.min(Math.max(-o,-l),o),f=-d*d+u*(u+2*l)+c):u<=p?(d=0,u=Math.min(Math.max(-o,-l),o),f=u*(u+2*l)+c):(d=Math.max(0,-(r*o+a)),u=d>0?o:Math.min(Math.max(-o,-l),o),f=-d*d+u*(u+2*l)+c);else u=r>0?-o:o,d=Math.max(0,-(r*u+a)),f=-d*d+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,d),i&&i.copy(Br).addScaledVector(To,u),f}intersectSphere(t,e){kn.subVectors(t.center,this.origin);const n=kn.dot(this.direction),i=kn.dot(kn)-n*n,o=t.radius*t.radius;if(i>o)return null;const r=Math.sqrt(o-i),a=n-r,l=n+r;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,o,r,a,l;const c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return c>=0?(n=(t.min.x-u.x)*c,i=(t.max.x-u.x)*c):(n=(t.max.x-u.x)*c,i=(t.min.x-u.x)*c),h>=0?(o=(t.min.y-u.y)*h,r=(t.max.y-u.y)*h):(o=(t.max.y-u.y)*h,r=(t.min.y-u.y)*h),n>r||o>i||((o>n||isNaN(n))&&(n=o),(r<i||isNaN(i))&&(i=r),d>=0?(a=(t.min.z-u.z)*d,l=(t.max.z-u.z)*d):(a=(t.max.z-u.z)*d,l=(t.min.z-u.z)*d),n>l||a>i)||((a>n||n!==n)&&(n=a),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,kn)!==null}intersectTriangle(t,e,n,i,o){Or.subVectors(e,t),Ao.subVectors(n,t),kr.crossVectors(Or,Ao);let r=this.direction.dot(kr),a;if(r>0){if(i)return null;a=1}else if(r<0)a=-1,r=-r;else return null;si.subVectors(this.origin,t);const l=a*this.direction.dot(Ao.crossVectors(si,Ao));if(l<0)return null;const c=a*this.direction.dot(Or.cross(si));if(c<0||l+c>r)return null;const h=-a*si.dot(kr);return h<0?null:this.at(h/r,o)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class se{constructor(t,e,n,i,o,r,a,l,c,h,d,u,f,p,_,g){se.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,o,r,a,l,c,h,d,u,f,p,_,g)}set(t,e,n,i,o,r,a,l,c,h,d,u,f,p,_,g){const m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=i,m[1]=o,m[5]=r,m[9]=a,m[13]=l,m[2]=c,m[6]=h,m[10]=d,m[14]=u,m[3]=f,m[7]=p,m[11]=_,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new se().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,i=1/Ki.setFromMatrixColumn(t,0).length(),o=1/Ki.setFromMatrixColumn(t,1).length(),r=1/Ki.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*o,e[5]=n[5]*o,e[6]=n[6]*o,e[7]=0,e[8]=n[8]*r,e[9]=n[9]*r,e[10]=n[10]*r,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,i=t.y,o=t.z,r=Math.cos(n),a=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(o),d=Math.sin(o);if(t.order==="XYZ"){const u=r*h,f=r*d,p=a*h,_=a*d;e[0]=l*h,e[4]=-l*d,e[8]=c,e[1]=f+p*c,e[5]=u-_*c,e[9]=-a*l,e[2]=_-u*c,e[6]=p+f*c,e[10]=r*l}else if(t.order==="YXZ"){const u=l*h,f=l*d,p=c*h,_=c*d;e[0]=u+_*a,e[4]=p*a-f,e[8]=r*c,e[1]=r*d,e[5]=r*h,e[9]=-a,e[2]=f*a-p,e[6]=_+u*a,e[10]=r*l}else if(t.order==="ZXY"){const u=l*h,f=l*d,p=c*h,_=c*d;e[0]=u-_*a,e[4]=-r*d,e[8]=p+f*a,e[1]=f+p*a,e[5]=r*h,e[9]=_-u*a,e[2]=-r*c,e[6]=a,e[10]=r*l}else if(t.order==="ZYX"){const u=r*h,f=r*d,p=a*h,_=a*d;e[0]=l*h,e[4]=p*c-f,e[8]=u*c+_,e[1]=l*d,e[5]=_*c+u,e[9]=f*c-p,e[2]=-c,e[6]=a*l,e[10]=r*l}else if(t.order==="YZX"){const u=r*l,f=r*c,p=a*l,_=a*c;e[0]=l*h,e[4]=_-u*d,e[8]=p*d+f,e[1]=d,e[5]=r*h,e[9]=-a*h,e[2]=-c*h,e[6]=f*d+p,e[10]=u-_*d}else if(t.order==="XZY"){const u=r*l,f=r*c,p=a*l,_=a*c;e[0]=l*h,e[4]=-d,e[8]=c*h,e[1]=u*d+_,e[5]=r*h,e[9]=f*d-p,e[2]=p*d-f,e[6]=a*h,e[10]=_*d+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(df,t,uf)}lookAt(t,e,n){const i=this.elements;return Qe.subVectors(t,e),Qe.lengthSq()===0&&(Qe.z=1),Qe.normalize(),oi.crossVectors(n,Qe),oi.lengthSq()===0&&(Math.abs(n.z)===1?Qe.x+=1e-4:Qe.z+=1e-4,Qe.normalize(),oi.crossVectors(n,Qe)),oi.normalize(),Co.crossVectors(Qe,oi),i[0]=oi.x,i[4]=Co.x,i[8]=Qe.x,i[1]=oi.y,i[5]=Co.y,i[9]=Qe.y,i[2]=oi.z,i[6]=Co.z,i[10]=Qe.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,o=this.elements,r=n[0],a=n[4],l=n[8],c=n[12],h=n[1],d=n[5],u=n[9],f=n[13],p=n[2],_=n[6],g=n[10],m=n[14],x=n[3],y=n[7],v=n[11],L=n[15],E=i[0],T=i[4],P=i[8],b=i[12],M=i[1],D=i[5],G=i[9],R=i[13],N=i[2],I=i[6],k=i[10],B=i[14],W=i[3],K=i[7],et=i[11],it=i[15];return o[0]=r*E+a*M+l*N+c*W,o[4]=r*T+a*D+l*I+c*K,o[8]=r*P+a*G+l*k+c*et,o[12]=r*b+a*R+l*B+c*it,o[1]=h*E+d*M+u*N+f*W,o[5]=h*T+d*D+u*I+f*K,o[9]=h*P+d*G+u*k+f*et,o[13]=h*b+d*R+u*B+f*it,o[2]=p*E+_*M+g*N+m*W,o[6]=p*T+_*D+g*I+m*K,o[10]=p*P+_*G+g*k+m*et,o[14]=p*b+_*R+g*B+m*it,o[3]=x*E+y*M+v*N+L*W,o[7]=x*T+y*D+v*I+L*K,o[11]=x*P+y*G+v*k+L*et,o[15]=x*b+y*R+v*B+L*it,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],i=t[8],o=t[12],r=t[1],a=t[5],l=t[9],c=t[13],h=t[2],d=t[6],u=t[10],f=t[14],p=t[3],_=t[7],g=t[11],m=t[15];return p*(+o*l*d-i*c*d-o*a*u+n*c*u+i*a*f-n*l*f)+_*(+e*l*f-e*c*u+o*r*u-i*r*f+i*c*h-o*l*h)+g*(+e*c*d-e*a*f-o*r*d+n*r*f+o*a*h-n*c*h)+m*(-i*a*h-e*l*d+e*a*u+i*r*d-n*r*u+n*l*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],o=t[3],r=t[4],a=t[5],l=t[6],c=t[7],h=t[8],d=t[9],u=t[10],f=t[11],p=t[12],_=t[13],g=t[14],m=t[15],x=d*g*c-_*u*c+_*l*f-a*g*f-d*l*m+a*u*m,y=p*u*c-h*g*c-p*l*f+r*g*f+h*l*m-r*u*m,v=h*_*c-p*d*c+p*a*f-r*_*f-h*a*m+r*d*m,L=p*d*l-h*_*l-p*a*u+r*_*u+h*a*g-r*d*g,E=e*x+n*y+i*v+o*L;if(E===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const T=1/E;return t[0]=x*T,t[1]=(_*u*o-d*g*o-_*i*f+n*g*f+d*i*m-n*u*m)*T,t[2]=(a*g*o-_*l*o+_*i*c-n*g*c-a*i*m+n*l*m)*T,t[3]=(d*l*o-a*u*o-d*i*c+n*u*c+a*i*f-n*l*f)*T,t[4]=y*T,t[5]=(h*g*o-p*u*o+p*i*f-e*g*f-h*i*m+e*u*m)*T,t[6]=(p*l*o-r*g*o-p*i*c+e*g*c+r*i*m-e*l*m)*T,t[7]=(r*u*o-h*l*o+h*i*c-e*u*c-r*i*f+e*l*f)*T,t[8]=v*T,t[9]=(p*d*o-h*_*o-p*n*f+e*_*f+h*n*m-e*d*m)*T,t[10]=(r*_*o-p*a*o+p*n*c-e*_*c-r*n*m+e*a*m)*T,t[11]=(h*a*o-r*d*o-h*n*c+e*d*c+r*n*f-e*a*f)*T,t[12]=L*T,t[13]=(h*_*i-p*d*i+p*n*u-e*_*u-h*n*g+e*d*g)*T,t[14]=(p*a*i-r*_*i-p*n*l+e*_*l+r*n*g-e*a*g)*T,t[15]=(r*d*i-h*a*i+h*n*l-e*d*l-r*n*u+e*a*u)*T,this}scale(t){const e=this.elements,n=t.x,i=t.y,o=t.z;return e[0]*=n,e[4]*=i,e[8]*=o,e[1]*=n,e[5]*=i,e[9]*=o,e[2]*=n,e[6]*=i,e[10]*=o,e[3]*=n,e[7]*=i,e[11]*=o,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),i=Math.sin(e),o=1-n,r=t.x,a=t.y,l=t.z,c=o*r,h=o*a;return this.set(c*r+n,c*a-i*l,c*l+i*a,0,c*a+i*l,h*a+n,h*l-i*r,0,c*l-i*a,h*l+i*r,o*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,o,r){return this.set(1,n,o,0,t,1,r,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){const i=this.elements,o=e._x,r=e._y,a=e._z,l=e._w,c=o+o,h=r+r,d=a+a,u=o*c,f=o*h,p=o*d,_=r*h,g=r*d,m=a*d,x=l*c,y=l*h,v=l*d,L=n.x,E=n.y,T=n.z;return i[0]=(1-(_+m))*L,i[1]=(f+v)*L,i[2]=(p-y)*L,i[3]=0,i[4]=(f-v)*E,i[5]=(1-(u+m))*E,i[6]=(g+x)*E,i[7]=0,i[8]=(p+y)*T,i[9]=(g-x)*T,i[10]=(1-(u+_))*T,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){const i=this.elements;let o=Ki.set(i[0],i[1],i[2]).length();const r=Ki.set(i[4],i[5],i[6]).length(),a=Ki.set(i[8],i[9],i[10]).length();this.determinant()<0&&(o=-o),t.x=i[12],t.y=i[13],t.z=i[14],Sn.copy(this);const c=1/o,h=1/r,d=1/a;return Sn.elements[0]*=c,Sn.elements[1]*=c,Sn.elements[2]*=c,Sn.elements[4]*=h,Sn.elements[5]*=h,Sn.elements[6]*=h,Sn.elements[8]*=d,Sn.elements[9]*=d,Sn.elements[10]*=d,e.setFromRotationMatrix(Sn),n.x=o,n.y=r,n.z=a,this}makePerspective(t,e,n,i,o,r,a=Zn){const l=this.elements,c=2*o/(e-t),h=2*o/(n-i),d=(e+t)/(e-t),u=(n+i)/(n-i);let f,p;if(a===Zn)f=-(r+o)/(r-o),p=-2*r*o/(r-o);else if(a===ur)f=-r/(r-o),p=-r*o/(r-o);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=h,l[9]=u,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=p,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,i,o,r,a=Zn){const l=this.elements,c=1/(e-t),h=1/(n-i),d=1/(r-o),u=(e+t)*c,f=(n+i)*h;let p,_;if(a===Zn)p=(r+o)*d,_=-2*d;else if(a===ur)p=o*d,_=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-u,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-f,l[2]=0,l[6]=0,l[10]=_,l[14]=-p,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const Ki=new A,Sn=new se,df=new A(0,0,0),uf=new A(1,1,1),oi=new A,Co=new A,Qe=new A,wc=new se,Ec=new ln;class qe{constructor(t=0,e=0,n=0,i=qe.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const i=t.elements,o=i[0],r=i[4],a=i[8],l=i[1],c=i[5],h=i[9],d=i[2],u=i[6],f=i[10];switch(e){case"XYZ":this._y=Math.asin(ze(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-r,o)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ze(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,o),this._z=0);break;case"ZXY":this._x=Math.asin(ze(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-r,c)):(this._y=0,this._z=Math.atan2(l,o));break;case"ZYX":this._y=Math.asin(-ze(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(l,o)):(this._x=0,this._z=Math.atan2(-r,c));break;case"YZX":this._z=Math.asin(ze(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,o)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-ze(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(a,o)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return wc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(wc,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Ec.setFromEuler(this),this.setFromQuaternion(Ec,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}qe.DEFAULT_ORDER="XYZ";class _d{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let ff=0;const Tc=new A,Ji=new ln,Hn=new se,Ro=new A,Fs=new A,pf=new A,mf=new ln,Ac=new A(1,0,0),Cc=new A(0,1,0),Rc=new A(0,0,1),Pc={type:"added"},gf={type:"removed"},ji={type:"childadded",child:null},Hr={type:"childremoved",child:null};class Te extends Ps{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ff++}),this.uuid=mi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Te.DEFAULT_UP.clone();const t=new A,e=new qe,n=new ln,i=new A(1,1,1);function o(){n.setFromEuler(e,!1)}function r(){e.setFromQuaternion(n,void 0,!1)}e._onChange(o),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new se},normalMatrix:{value:new Ht}}),this.matrix=new se,this.matrixWorld=new se,this.matrixAutoUpdate=Te.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Te.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new _d,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ji.setFromAxisAngle(t,e),this.quaternion.multiply(Ji),this}rotateOnWorldAxis(t,e){return Ji.setFromAxisAngle(t,e),this.quaternion.premultiply(Ji),this}rotateX(t){return this.rotateOnAxis(Ac,t)}rotateY(t){return this.rotateOnAxis(Cc,t)}rotateZ(t){return this.rotateOnAxis(Rc,t)}translateOnAxis(t,e){return Tc.copy(t).applyQuaternion(this.quaternion),this.position.add(Tc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Ac,t)}translateY(t){return this.translateOnAxis(Cc,t)}translateZ(t){return this.translateOnAxis(Rc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Hn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Ro.copy(t):Ro.set(t,e,n);const i=this.parent;this.updateWorldMatrix(!0,!1),Fs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Hn.lookAt(Fs,Ro,this.up):Hn.lookAt(Ro,Fs,this.up),this.quaternion.setFromRotationMatrix(Hn),i&&(Hn.extractRotation(i.matrixWorld),Ji.setFromRotationMatrix(Hn),this.quaternion.premultiply(Ji.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Pc),ji.child=t,this.dispatchEvent(ji),ji.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(gf),Hr.child=t,this.dispatchEvent(Hr),Hr.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Hn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Hn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Hn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Pc),ji.child=t,this.dispatchEvent(ji),ji.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){const r=this.children[n].getObjectByProperty(t,e);if(r!==void 0)return r}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const i=this.children;for(let o=0,r=i.length;o<r;o++)i[o].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Fs,t,pf),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Fs,mf,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const i=this.children;for(let o=0,r=i.length;o<r;o++)i[o].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function o(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=o(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const d=l[c];o(t.shapes,d)}else o(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(o(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(o(t.materials,this.material[l]));i.material=a}else i.material=o(t.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){const l=this.animations[a];i.animations.push(o(t.animations,l))}}if(e){const a=r(t.geometries),l=r(t.materials),c=r(t.textures),h=r(t.images),d=r(t.shapes),u=r(t.skeletons),f=r(t.animations),p=r(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=i,n;function r(a){const l=[];for(const c in a){const h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const i=t.children[n];this.add(i.clone())}return this}}Te.DEFAULT_UP=new A(0,1,0);Te.DEFAULT_MATRIX_AUTO_UPDATE=!0;Te.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const wn=new A,Vn=new A,Vr=new A,Gn=new A,Qi=new A,ts=new A,Dc=new A,Gr=new A,Wr=new A,Xr=new A,Yr=new ye,qr=new ye,Zr=new ye;class xn{constructor(t=new A,e=new A,n=new A){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),wn.subVectors(t,e),i.cross(wn);const o=i.lengthSq();return o>0?i.multiplyScalar(1/Math.sqrt(o)):i.set(0,0,0)}static getBarycoord(t,e,n,i,o){wn.subVectors(i,e),Vn.subVectors(n,e),Vr.subVectors(t,e);const r=wn.dot(wn),a=wn.dot(Vn),l=wn.dot(Vr),c=Vn.dot(Vn),h=Vn.dot(Vr),d=r*c-a*a;if(d===0)return o.set(0,0,0),null;const u=1/d,f=(c*l-a*h)*u,p=(r*h-a*l)*u;return o.set(1-f-p,p,f)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,Gn)===null?!1:Gn.x>=0&&Gn.y>=0&&Gn.x+Gn.y<=1}static getInterpolation(t,e,n,i,o,r,a,l){return this.getBarycoord(t,e,n,i,Gn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(o,Gn.x),l.addScaledVector(r,Gn.y),l.addScaledVector(a,Gn.z),l)}static getInterpolatedAttribute(t,e,n,i,o,r){return Yr.setScalar(0),qr.setScalar(0),Zr.setScalar(0),Yr.fromBufferAttribute(t,e),qr.fromBufferAttribute(t,n),Zr.fromBufferAttribute(t,i),r.setScalar(0),r.addScaledVector(Yr,o.x),r.addScaledVector(qr,o.y),r.addScaledVector(Zr,o.z),r}static isFrontFacing(t,e,n,i){return wn.subVectors(n,e),Vn.subVectors(t,e),wn.cross(Vn).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return wn.subVectors(this.c,this.b),Vn.subVectors(this.a,this.b),wn.cross(Vn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return xn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return xn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,o){return xn.getInterpolation(t,this.a,this.b,this.c,e,n,i,o)}containsPoint(t){return xn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return xn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,i=this.b,o=this.c;let r,a;Qi.subVectors(i,n),ts.subVectors(o,n),Gr.subVectors(t,n);const l=Qi.dot(Gr),c=ts.dot(Gr);if(l<=0&&c<=0)return e.copy(n);Wr.subVectors(t,i);const h=Qi.dot(Wr),d=ts.dot(Wr);if(h>=0&&d<=h)return e.copy(i);const u=l*d-h*c;if(u<=0&&l>=0&&h<=0)return r=l/(l-h),e.copy(n).addScaledVector(Qi,r);Xr.subVectors(t,o);const f=Qi.dot(Xr),p=ts.dot(Xr);if(p>=0&&f<=p)return e.copy(o);const _=f*c-l*p;if(_<=0&&c>=0&&p<=0)return a=c/(c-p),e.copy(n).addScaledVector(ts,a);const g=h*p-f*d;if(g<=0&&d-h>=0&&f-p>=0)return Dc.subVectors(o,i),a=(d-h)/(d-h+(f-p)),e.copy(i).addScaledVector(Dc,a);const m=1/(g+_+u);return r=_*m,a=u*m,e.copy(n).addScaledVector(Qi,r).addScaledVector(ts,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const xd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ri={h:0,s:0,l:0},Po={h:0,s:0,l:0};function $r(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}class St{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=$e){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ne.toWorkingColorSpace(this,e),this}setRGB(t,e,n,i=ne.workingColorSpace){return this.r=t,this.g=e,this.b=n,ne.toWorkingColorSpace(this,i),this}setHSL(t,e,n,i=ne.workingColorSpace){if(t=ju(t,1),e=ze(e,0,1),n=ze(n,0,1),e===0)this.r=this.g=this.b=n;else{const o=n<=.5?n*(1+e):n+e-n*e,r=2*n-o;this.r=$r(r,o,t+1/3),this.g=$r(r,o,t),this.b=$r(r,o,t-1/3)}return ne.toWorkingColorSpace(this,i),this}setStyle(t,e=$e){function n(o){o!==void 0&&parseFloat(o)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let o;const r=i[1],a=i[2];switch(r){case"rgb":case"rgba":if(o=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(o[4]),this.setRGB(Math.min(255,parseInt(o[1],10))/255,Math.min(255,parseInt(o[2],10))/255,Math.min(255,parseInt(o[3],10))/255,e);if(o=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(o[4]),this.setRGB(Math.min(100,parseInt(o[1],10))/100,Math.min(100,parseInt(o[2],10))/100,Math.min(100,parseInt(o[3],10))/100,e);break;case"hsl":case"hsla":if(o=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(o[4]),this.setHSL(parseFloat(o[1])/360,parseFloat(o[2])/100,parseFloat(o[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){const o=i[1],r=o.length;if(r===3)return this.setRGB(parseInt(o.charAt(0),16)/15,parseInt(o.charAt(1),16)/15,parseInt(o.charAt(2),16)/15,e);if(r===6)return this.setHex(parseInt(o,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=$e){const n=xd[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Kn(t.r),this.g=Kn(t.g),this.b=Kn(t.b),this}copyLinearToSRGB(t){return this.r=Ms(t.r),this.g=Ms(t.g),this.b=Ms(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=$e){return ne.fromWorkingColorSpace(Fe.copy(this),t),Math.round(ze(Fe.r*255,0,255))*65536+Math.round(ze(Fe.g*255,0,255))*256+Math.round(ze(Fe.b*255,0,255))}getHexString(t=$e){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ne.workingColorSpace){ne.fromWorkingColorSpace(Fe.copy(this),e);const n=Fe.r,i=Fe.g,o=Fe.b,r=Math.max(n,i,o),a=Math.min(n,i,o);let l,c;const h=(a+r)/2;if(a===r)l=0,c=0;else{const d=r-a;switch(c=h<=.5?d/(r+a):d/(2-r-a),r){case n:l=(i-o)/d+(i<o?6:0);break;case i:l=(o-n)/d+2;break;case o:l=(n-i)/d+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=ne.workingColorSpace){return ne.fromWorkingColorSpace(Fe.copy(this),e),t.r=Fe.r,t.g=Fe.g,t.b=Fe.b,t}getStyle(t=$e){ne.fromWorkingColorSpace(Fe.copy(this),t);const e=Fe.r,n=Fe.g,i=Fe.b;return t!==$e?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(ri),this.setHSL(ri.h+t,ri.s+e,ri.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(ri),t.getHSL(Po);const n=Lr(ri.h,Po.h,e),i=Lr(ri.s,Po.s,e),o=Lr(ri.l,Po.l,e);return this.setHSL(n,i,o),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,i=this.b,o=t.elements;return this.r=o[0]*e+o[3]*n+o[6]*i,this.g=o[1]*e+o[4]*n+o[7]*i,this.b=o[2]*e+o[5]*n+o[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Fe=new St;St.NAMES=xd;let _f=0;class Ds extends Ps{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:_f++}),this.uuid=mi(),this.name="",this.blending=vs,this.side=xi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ya,this.blendDst=Ma,this.blendEquation=Pi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new St(0,0,0),this.blendAlpha=0,this.depthFunc=Ss,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=mc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Xi,this.stencilZFail=Xi,this.stencilZPass=Xi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==vs&&(n.blending=this.blending),this.side!==xi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==ya&&(n.blendSrc=this.blendSrc),this.blendDst!==Ma&&(n.blendDst=this.blendDst),this.blendEquation!==Pi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Ss&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==mc&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Xi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Xi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Xi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(o){const r=[];for(const a in o){const l=o[a];delete l.metadata,r.push(l)}return r}if(e){const o=i(t.textures),r=i(t.images);o.length>0&&(n.textures=o),r.length>0&&(n.images=r)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const i=e.length;n=new Array(i);for(let o=0;o!==i;++o)n[o]=e[o].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class Le extends Ds{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new St(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new qe,this.combine=Sl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Ee=new A,Do=new ut;class Je{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=ol,this.updateRanges=[],this.gpuType=Un,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,o=this.itemSize;i<o;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Do.fromBufferAttribute(this,e),Do.applyMatrix3(t),this.setXY(e,Do.x,Do.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Ee.fromBufferAttribute(this,e),Ee.applyMatrix3(t),this.setXYZ(e,Ee.x,Ee.y,Ee.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Ee.fromBufferAttribute(this,e),Ee.applyMatrix4(t),this.setXYZ(e,Ee.x,Ee.y,Ee.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ee.fromBufferAttribute(this,e),Ee.applyNormalMatrix(t),this.setXYZ(e,Ee.x,Ee.y,Ee.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ee.fromBufferAttribute(this,e),Ee.transformDirection(t),this.setXYZ(e,Ee.x,Ee.y,Ee.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=In(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=ce(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=In(e,this.array)),e}setX(t,e){return this.normalized&&(e=ce(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=In(e,this.array)),e}setY(t,e){return this.normalized&&(e=ce(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=In(e,this.array)),e}setZ(t,e){return this.normalized&&(e=ce(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=In(e,this.array)),e}setW(t,e){return this.normalized&&(e=ce(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=ce(e,this.array),n=ce(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=ce(e,this.array),n=ce(n,this.array),i=ce(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,o){return t*=this.itemSize,this.normalized&&(e=ce(e,this.array),n=ce(n,this.array),i=ce(i,this.array),o=ce(o,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=o,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==ol&&(t.usage=this.usage),t}}class vd extends Je{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class yd extends Je{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class qt extends Je{constructor(t,e,n){super(new Float32Array(t),e,n)}}let xf=0;const un=new se,Kr=new Te,es=new A,tn=new Gi,Bs=new Gi,Pe=new A;class we extends Ps{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:xf++}),this.uuid=mi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(pd(t)?yd:vd)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const o=new Ht().getNormalMatrix(t);n.applyNormalMatrix(o),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return un.makeRotationFromQuaternion(t),this.applyMatrix4(un),this}rotateX(t){return un.makeRotationX(t),this.applyMatrix4(un),this}rotateY(t){return un.makeRotationY(t),this.applyMatrix4(un),this}rotateZ(t){return un.makeRotationZ(t),this.applyMatrix4(un),this}translate(t,e,n){return un.makeTranslation(t,e,n),this.applyMatrix4(un),this}scale(t,e,n){return un.makeScale(t,e,n),this.applyMatrix4(un),this}lookAt(t){return Kr.lookAt(t),Kr.updateMatrix(),this.applyMatrix4(Kr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(es).negate(),this.translate(es.x,es.y,es.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let i=0,o=t.length;i<o;i++){const r=t[i];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new qt(n,3))}else{for(let n=0,i=e.count;n<i;n++){const o=t[n];e.setXYZ(n,o.x,o.y,o.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Gi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new A(-1/0,-1/0,-1/0),new A(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){const o=e[n];tn.setFromBufferAttribute(o),this.morphTargetsRelative?(Pe.addVectors(this.boundingBox.min,tn.min),this.boundingBox.expandByPoint(Pe),Pe.addVectors(this.boundingBox.max,tn.max),this.boundingBox.expandByPoint(Pe)):(this.boundingBox.expandByPoint(tn.min),this.boundingBox.expandByPoint(tn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new xo);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new A,1/0);return}if(t){const n=this.boundingSphere.center;if(tn.setFromBufferAttribute(t),e)for(let o=0,r=e.length;o<r;o++){const a=e[o];Bs.setFromBufferAttribute(a),this.morphTargetsRelative?(Pe.addVectors(tn.min,Bs.min),tn.expandByPoint(Pe),Pe.addVectors(tn.max,Bs.max),tn.expandByPoint(Pe)):(tn.expandByPoint(Bs.min),tn.expandByPoint(Bs.max))}tn.getCenter(n);let i=0;for(let o=0,r=t.count;o<r;o++)Pe.fromBufferAttribute(t,o),i=Math.max(i,n.distanceToSquared(Pe));if(e)for(let o=0,r=e.length;o<r;o++){const a=e[o],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)Pe.fromBufferAttribute(a,c),l&&(es.fromBufferAttribute(t,c),Pe.add(es)),i=Math.max(i,n.distanceToSquared(Pe))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,i=e.normal,o=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Je(new Float32Array(4*n.count),4));const r=this.getAttribute("tangent"),a=[],l=[];for(let P=0;P<n.count;P++)a[P]=new A,l[P]=new A;const c=new A,h=new A,d=new A,u=new ut,f=new ut,p=new ut,_=new A,g=new A;function m(P,b,M){c.fromBufferAttribute(n,P),h.fromBufferAttribute(n,b),d.fromBufferAttribute(n,M),u.fromBufferAttribute(o,P),f.fromBufferAttribute(o,b),p.fromBufferAttribute(o,M),h.sub(c),d.sub(c),f.sub(u),p.sub(u);const D=1/(f.x*p.y-p.x*f.y);isFinite(D)&&(_.copy(h).multiplyScalar(p.y).addScaledVector(d,-f.y).multiplyScalar(D),g.copy(d).multiplyScalar(f.x).addScaledVector(h,-p.x).multiplyScalar(D),a[P].add(_),a[b].add(_),a[M].add(_),l[P].add(g),l[b].add(g),l[M].add(g))}let x=this.groups;x.length===0&&(x=[{start:0,count:t.count}]);for(let P=0,b=x.length;P<b;++P){const M=x[P],D=M.start,G=M.count;for(let R=D,N=D+G;R<N;R+=3)m(t.getX(R+0),t.getX(R+1),t.getX(R+2))}const y=new A,v=new A,L=new A,E=new A;function T(P){L.fromBufferAttribute(i,P),E.copy(L);const b=a[P];y.copy(b),y.sub(L.multiplyScalar(L.dot(b))).normalize(),v.crossVectors(E,b);const D=v.dot(l[P])<0?-1:1;r.setXYZW(P,y.x,y.y,y.z,D)}for(let P=0,b=x.length;P<b;++P){const M=x[P],D=M.start,G=M.count;for(let R=D,N=D+G;R<N;R+=3)T(t.getX(R+0)),T(t.getX(R+1)),T(t.getX(R+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Je(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,f=n.count;u<f;u++)n.setXYZ(u,0,0,0);const i=new A,o=new A,r=new A,a=new A,l=new A,c=new A,h=new A,d=new A;if(t)for(let u=0,f=t.count;u<f;u+=3){const p=t.getX(u+0),_=t.getX(u+1),g=t.getX(u+2);i.fromBufferAttribute(e,p),o.fromBufferAttribute(e,_),r.fromBufferAttribute(e,g),h.subVectors(r,o),d.subVectors(i,o),h.cross(d),a.fromBufferAttribute(n,p),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,g),a.add(h),l.add(h),c.add(h),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let u=0,f=e.count;u<f;u+=3)i.fromBufferAttribute(e,u+0),o.fromBufferAttribute(e,u+1),r.fromBufferAttribute(e,u+2),h.subVectors(r,o),d.subVectors(i,o),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Pe.fromBufferAttribute(t,e),Pe.normalize(),t.setXYZ(e,Pe.x,Pe.y,Pe.z)}toNonIndexed(){function t(a,l){const c=a.array,h=a.itemSize,d=a.normalized,u=new c.constructor(l.length*h);let f=0,p=0;for(let _=0,g=l.length;_<g;_++){a.isInterleavedBufferAttribute?f=l[_]*a.data.stride+a.offset:f=l[_]*h;for(let m=0;m<h;m++)u[p++]=c[f++]}return new Je(u,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new we,n=this.index.array,i=this.attributes;for(const a in i){const l=i[a],c=t(l,n);e.setAttribute(a,c)}const o=this.morphAttributes;for(const a in o){const l=[],c=o[a];for(let h=0,d=c.length;h<d;h++){const u=c[h],f=t(u,n);l.push(f)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;const r=this.groups;for(let a=0,l=r.length;a<l;a++){const c=r[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const i={};let o=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let d=0,u=c.length;d<u;d++){const f=c[d];h.push(f.toJSON(t.data))}h.length>0&&(i[l]=h,o=!0)}o&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);const r=this.groups;r.length>0&&(t.data.groups=JSON.parse(JSON.stringify(r)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const i=t.attributes;for(const c in i){const h=i[c];this.setAttribute(c,h.clone(e))}const o=t.morphAttributes;for(const c in o){const h=[],d=o[c];for(let u=0,f=d.length;u<f;u++)h.push(d[u].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const r=t.groups;for(let c=0,h=r.length;c<h;c++){const d=r[c];this.addGroup(d.start,d.count,d.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Lc=new se,Si=new hf,Lo=new xo,Ic=new A,Io=new A,zo=new A,Uo=new A,Jr=new A,No=new A,zc=new A,Fo=new A;class bt extends Te{constructor(t=new we,e=new Le){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,r=i.length;o<r;o++){const a=i[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=o}}}}getVertexPosition(t,e){const n=this.geometry,i=n.attributes.position,o=n.morphAttributes.position,r=n.morphTargetsRelative;e.fromBufferAttribute(i,t);const a=this.morphTargetInfluences;if(o&&a){No.set(0,0,0);for(let l=0,c=o.length;l<c;l++){const h=a[l],d=o[l];h!==0&&(Jr.fromBufferAttribute(d,t),r?No.addScaledVector(Jr,h):No.addScaledVector(Jr.sub(e),h))}e.add(No)}return e}raycast(t,e){const n=this.geometry,i=this.material,o=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Lo.copy(n.boundingSphere),Lo.applyMatrix4(o),Si.copy(t.ray).recast(t.near),!(Lo.containsPoint(Si.origin)===!1&&(Si.intersectSphere(Lo,Ic)===null||Si.origin.distanceToSquared(Ic)>(t.far-t.near)**2))&&(Lc.copy(o).invert(),Si.copy(t.ray).applyMatrix4(Lc),!(n.boundingBox!==null&&Si.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Si)))}_computeIntersections(t,e,n){let i;const o=this.geometry,r=this.material,a=o.index,l=o.attributes.position,c=o.attributes.uv,h=o.attributes.uv1,d=o.attributes.normal,u=o.groups,f=o.drawRange;if(a!==null)if(Array.isArray(r))for(let p=0,_=u.length;p<_;p++){const g=u[p],m=r[g.materialIndex],x=Math.max(g.start,f.start),y=Math.min(a.count,Math.min(g.start+g.count,f.start+f.count));for(let v=x,L=y;v<L;v+=3){const E=a.getX(v),T=a.getX(v+1),P=a.getX(v+2);i=Bo(this,m,t,n,c,h,d,E,T,P),i&&(i.faceIndex=Math.floor(v/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{const p=Math.max(0,f.start),_=Math.min(a.count,f.start+f.count);for(let g=p,m=_;g<m;g+=3){const x=a.getX(g),y=a.getX(g+1),v=a.getX(g+2);i=Bo(this,r,t,n,c,h,d,x,y,v),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(r))for(let p=0,_=u.length;p<_;p++){const g=u[p],m=r[g.materialIndex],x=Math.max(g.start,f.start),y=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let v=x,L=y;v<L;v+=3){const E=v,T=v+1,P=v+2;i=Bo(this,m,t,n,c,h,d,E,T,P),i&&(i.faceIndex=Math.floor(v/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{const p=Math.max(0,f.start),_=Math.min(l.count,f.start+f.count);for(let g=p,m=_;g<m;g+=3){const x=g,y=g+1,v=g+2;i=Bo(this,r,t,n,c,h,d,x,y,v),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}}}function vf(s,t,e,n,i,o,r,a){let l;if(t.side===Ke?l=n.intersectTriangle(r,o,i,!0,a):l=n.intersectTriangle(i,o,r,t.side===xi,a),l===null)return null;Fo.copy(a),Fo.applyMatrix4(s.matrixWorld);const c=e.ray.origin.distanceTo(Fo);return c<e.near||c>e.far?null:{distance:c,point:Fo.clone(),object:s}}function Bo(s,t,e,n,i,o,r,a,l,c){s.getVertexPosition(a,Io),s.getVertexPosition(l,zo),s.getVertexPosition(c,Uo);const h=vf(s,t,e,n,Io,zo,Uo,zc);if(h){const d=new A;xn.getBarycoord(zc,Io,zo,Uo,d),i&&(h.uv=xn.getInterpolatedAttribute(i,a,l,c,d,new ut)),o&&(h.uv1=xn.getInterpolatedAttribute(o,a,l,c,d,new ut)),r&&(h.normal=xn.getInterpolatedAttribute(r,a,l,c,d,new A),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const u={a,b:l,c,normal:new A,materialIndex:0};xn.getNormal(Io,zo,Uo,u.normal),h.face=u,h.barycoord=d}return h}class vn extends we{constructor(t=1,e=1,n=1,i=1,o=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:o,depthSegments:r};const a=this;i=Math.floor(i),o=Math.floor(o),r=Math.floor(r);const l=[],c=[],h=[],d=[];let u=0,f=0;p("z","y","x",-1,-1,n,e,t,r,o,0),p("z","y","x",1,-1,n,e,-t,r,o,1),p("x","z","y",1,1,t,n,e,i,r,2),p("x","z","y",1,-1,t,n,-e,i,r,3),p("x","y","z",1,-1,t,e,n,i,o,4),p("x","y","z",-1,-1,t,e,-n,i,o,5),this.setIndex(l),this.setAttribute("position",new qt(c,3)),this.setAttribute("normal",new qt(h,3)),this.setAttribute("uv",new qt(d,2));function p(_,g,m,x,y,v,L,E,T,P,b){const M=v/T,D=L/P,G=v/2,R=L/2,N=E/2,I=T+1,k=P+1;let B=0,W=0;const K=new A;for(let et=0;et<k;et++){const it=et*D-R;for(let ht=0;ht<I;ht++){const Pt=ht*M-G;K[_]=Pt*x,K[g]=it*y,K[m]=N,c.push(K.x,K.y,K.z),K[_]=0,K[g]=0,K[m]=E>0?1:-1,h.push(K.x,K.y,K.z),d.push(ht/T),d.push(1-et/P),B+=1}}for(let et=0;et<P;et++)for(let it=0;it<T;it++){const ht=u+it+I*et,Pt=u+it+I*(et+1),Z=u+(it+1)+I*(et+1),tt=u+(it+1)+I*et;l.push(ht,Pt,tt),l.push(Pt,Z,tt),W+=6}a.addGroup(f,W,b),f+=W,u+=B}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new vn(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function Cs(s){const t={};for(const e in s){t[e]={};for(const n in s[e]){const i=s[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function Ge(s){const t={};for(let e=0;e<s.length;e++){const n=Cs(s[e]);for(const i in n)t[i]=n[i]}return t}function yf(s){const t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function Md(s){const t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ne.workingColorSpace}const Mf={clone:Cs,merge:Ge};var bf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Sf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class vi extends Ds{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=bf,this.fragmentShader=Sf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Cs(t.uniforms),this.uniformsGroups=yf(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const i in this.uniforms){const r=this.uniforms[i].value;r&&r.isTexture?e.uniforms[i]={type:"t",value:r.toJSON(t).uuid}:r&&r.isColor?e.uniforms[i]={type:"c",value:r.getHex()}:r&&r.isVector2?e.uniforms[i]={type:"v2",value:r.toArray()}:r&&r.isVector3?e.uniforms[i]={type:"v3",value:r.toArray()}:r&&r.isVector4?e.uniforms[i]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?e.uniforms[i]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?e.uniforms[i]={type:"m4",value:r.toArray()}:e.uniforms[i]={value:r}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class bd extends Te{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new se,this.projectionMatrix=new se,this.projectionMatrixInverse=new se,this.coordinateSystem=Zn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const ai=new A,Uc=new ut,Nc=new ut;class _n extends bd{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=rl*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Dr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return rl*2*Math.atan(Math.tan(Dr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){ai.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(ai.x,ai.y).multiplyScalar(-t/ai.z),ai.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ai.x,ai.y).multiplyScalar(-t/ai.z)}getViewSize(t,e){return this.getViewBounds(t,Uc,Nc),e.subVectors(Nc,Uc)}setViewOffset(t,e,n,i,o,r){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=o,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Dr*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,o=-.5*i;const r=this.view;if(this.view!==null&&this.view.enabled){const l=r.fullWidth,c=r.fullHeight;o+=r.offsetX*i/l,e-=r.offsetY*n/c,i*=r.width/l,n*=r.height/c}const a=this.filmOffset;a!==0&&(o+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(o,o+i,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const ns=-90,is=1;class wf extends Te{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new _n(ns,is,t,e);i.layers=this.layers,this.add(i);const o=new _n(ns,is,t,e);o.layers=this.layers,this.add(o);const r=new _n(ns,is,t,e);r.layers=this.layers,this.add(r);const a=new _n(ns,is,t,e);a.layers=this.layers,this.add(a);const l=new _n(ns,is,t,e);l.layers=this.layers,this.add(l);const c=new _n(ns,is,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,i,o,r,a,l]=e;for(const c of e)this.remove(c);if(t===Zn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),o.up.set(0,0,-1),o.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===ur)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),o.up.set(0,0,1),o.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[o,r,a,l,c,h]=this.children,d=t.getRenderTarget(),u=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;const _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,i),t.render(e,o),t.setRenderTarget(n,1,i),t.render(e,r),t.setRenderTarget(n,2,i),t.render(e,a),t.setRenderTarget(n,3,i),t.render(e,l),t.setRenderTarget(n,4,i),t.render(e,c),n.texture.generateMipmaps=_,t.setRenderTarget(n,5,i),t.render(e,h),t.setRenderTarget(d,u,f),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}}class Sd extends He{constructor(t,e,n,i,o,r,a,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:ws,super(t,e,n,i,o,r,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Ef extends ki{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new Sd(i,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:zn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new vn(5,5,5),o=new vi({name:"CubemapFromEquirect",uniforms:Cs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ke,blending:fi});o.uniforms.tEquirect.value=e;const r=new bt(i,o),a=e.minFilter;return e.minFilter===zi&&(e.minFilter=zn),new wf(1,10,this).update(t,r),e.minFilter=a,r.geometry.dispose(),r.material.dispose(),this}clear(t,e,n,i){const o=t.getRenderTarget();for(let r=0;r<6;r++)t.setRenderTarget(this,r),t.clear(e,n,i);t.setRenderTarget(o)}}const jr=new A,Tf=new A,Af=new Ht;class Ci{constructor(t=new A(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const i=jr.subVectors(n,e).cross(Tf.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(jr),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const o=-(t.start.dot(this.normal)+this.constant)/i;return o<0||o>1?null:e.copy(t.start).addScaledVector(n,o)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||Af.getNormalMatrix(t),i=this.coplanarPoint(jr).applyMatrix4(t),o=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(o),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const wi=new xo,Oo=new A;class Dl{constructor(t=new Ci,e=new Ci,n=new Ci,i=new Ci,o=new Ci,r=new Ci){this.planes=[t,e,n,i,o,r]}set(t,e,n,i,o,r){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(i),a[4].copy(o),a[5].copy(r),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Zn){const n=this.planes,i=t.elements,o=i[0],r=i[1],a=i[2],l=i[3],c=i[4],h=i[5],d=i[6],u=i[7],f=i[8],p=i[9],_=i[10],g=i[11],m=i[12],x=i[13],y=i[14],v=i[15];if(n[0].setComponents(l-o,u-c,g-f,v-m).normalize(),n[1].setComponents(l+o,u+c,g+f,v+m).normalize(),n[2].setComponents(l+r,u+h,g+p,v+x).normalize(),n[3].setComponents(l-r,u-h,g-p,v-x).normalize(),n[4].setComponents(l-a,u-d,g-_,v-y).normalize(),e===Zn)n[5].setComponents(l+a,u+d,g+_,v+y).normalize();else if(e===ur)n[5].setComponents(a,d,_,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),wi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),wi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(wi)}intersectsSprite(t){return wi.center.set(0,0,0),wi.radius=.7071067811865476,wi.applyMatrix4(t.matrixWorld),this.intersectsSphere(wi)}intersectsSphere(t){const e=this.planes,n=t.center,i=-t.radius;for(let o=0;o<6;o++)if(e[o].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const i=e[n];if(Oo.x=i.normal.x>0?t.max.x:t.min.x,Oo.y=i.normal.y>0?t.max.y:t.min.y,Oo.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(Oo)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function wd(){let s=null,t=!1,e=null,n=null;function i(o,r){e(o,r),n=s.requestAnimationFrame(i)}return{start:function(){t!==!0&&e!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(o){e=o},setContext:function(o){s=o}}}function Cf(s){const t=new WeakMap;function e(a,l){const c=a.array,h=a.usage,d=c.byteLength,u=s.createBuffer();s.bindBuffer(l,u),s.bufferData(l,c,h),a.onUploadCallback();let f;if(c instanceof Float32Array)f=s.FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?f=s.HALF_FLOAT:f=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=s.SHORT;else if(c instanceof Uint32Array)f=s.UNSIGNED_INT;else if(c instanceof Int32Array)f=s.INT;else if(c instanceof Int8Array)f=s.BYTE;else if(c instanceof Uint8Array)f=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:d}}function n(a,l,c){const h=l.array,d=l.updateRanges;if(s.bindBuffer(c,a),d.length===0)s.bufferSubData(c,0,h);else{d.sort((f,p)=>f.start-p.start);let u=0;for(let f=1;f<d.length;f++){const p=d[u],_=d[f];_.start<=p.start+p.count+1?p.count=Math.max(p.count,_.start+_.count-p.start):(++u,d[u]=_)}d.length=u+1;for(let f=0,p=d.length;f<p;f++){const _=d[f];s.bufferSubData(c,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function o(a){a.isInterleavedBufferAttribute&&(a=a.data);const l=t.get(a);l&&(s.deleteBuffer(l.buffer),t.delete(a))}function r(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:i,remove:o,update:r}}class Jn extends we{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};const o=t/2,r=e/2,a=Math.floor(n),l=Math.floor(i),c=a+1,h=l+1,d=t/a,u=e/l,f=[],p=[],_=[],g=[];for(let m=0;m<h;m++){const x=m*u-r;for(let y=0;y<c;y++){const v=y*d-o;p.push(v,-x,0),_.push(0,0,1),g.push(y/a),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let x=0;x<a;x++){const y=x+c*m,v=x+c*(m+1),L=x+1+c*(m+1),E=x+1+c*m;f.push(y,v,E),f.push(v,L,E)}this.setIndex(f),this.setAttribute("position",new qt(p,3)),this.setAttribute("normal",new qt(_,3)),this.setAttribute("uv",new qt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Jn(t.width,t.height,t.widthSegments,t.heightSegments)}}var Rf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Pf=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Df=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Lf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,If=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,zf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Uf=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Nf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Ff=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Bf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Of=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,kf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Hf=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Vf=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Gf=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Wf=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Xf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Yf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,qf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Zf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,$f=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Kf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Jf=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,jf=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Qf=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,tp=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,ep=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,np=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,ip=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,sp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,op="gl_FragColor = linearToOutputTexel( gl_FragColor );",rp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ap=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,lp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,cp=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,hp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,dp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,up=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,pp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,mp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gp=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,_p=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,xp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,vp=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,yp=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Mp=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,bp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Sp=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,wp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Ep=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Tp=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Ap=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Cp=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Rp=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Pp=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Dp=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Lp=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ip=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,zp=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Up=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Np=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Fp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Bp=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Op=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,kp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Hp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Vp=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Gp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Wp=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Xp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Yp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,qp=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Zp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,$p=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Kp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Jp=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,jp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Qp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,tm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,em=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,nm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,im=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,sm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,om=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,rm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,am=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,lm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,cm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,hm=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,dm=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,um=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,fm=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,pm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,mm=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,gm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,_m=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,xm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,vm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,ym=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Mm=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,bm=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Sm=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,wm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Em=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Tm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Am=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Cm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Rm=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Pm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Dm=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Lm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Im=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,zm=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Um=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Nm=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Fm=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Bm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Om=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,km=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Hm=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Vm=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Gm=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wm=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Xm=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ym=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,qm=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Zm=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,$m=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Km=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Jm=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,jm=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Qm=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,t0=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,e0=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,n0=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,i0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,s0=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,o0=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,r0=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,a0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Xt={alphahash_fragment:Rf,alphahash_pars_fragment:Pf,alphamap_fragment:Df,alphamap_pars_fragment:Lf,alphatest_fragment:If,alphatest_pars_fragment:zf,aomap_fragment:Uf,aomap_pars_fragment:Nf,batching_pars_vertex:Ff,batching_vertex:Bf,begin_vertex:Of,beginnormal_vertex:kf,bsdfs:Hf,iridescence_fragment:Vf,bumpmap_pars_fragment:Gf,clipping_planes_fragment:Wf,clipping_planes_pars_fragment:Xf,clipping_planes_pars_vertex:Yf,clipping_planes_vertex:qf,color_fragment:Zf,color_pars_fragment:$f,color_pars_vertex:Kf,color_vertex:Jf,common:jf,cube_uv_reflection_fragment:Qf,defaultnormal_vertex:tp,displacementmap_pars_vertex:ep,displacementmap_vertex:np,emissivemap_fragment:ip,emissivemap_pars_fragment:sp,colorspace_fragment:op,colorspace_pars_fragment:rp,envmap_fragment:ap,envmap_common_pars_fragment:lp,envmap_pars_fragment:cp,envmap_pars_vertex:hp,envmap_physical_pars_fragment:Mp,envmap_vertex:dp,fog_vertex:up,fog_pars_vertex:fp,fog_fragment:pp,fog_pars_fragment:mp,gradientmap_pars_fragment:gp,lightmap_pars_fragment:_p,lights_lambert_fragment:xp,lights_lambert_pars_fragment:vp,lights_pars_begin:yp,lights_toon_fragment:bp,lights_toon_pars_fragment:Sp,lights_phong_fragment:wp,lights_phong_pars_fragment:Ep,lights_physical_fragment:Tp,lights_physical_pars_fragment:Ap,lights_fragment_begin:Cp,lights_fragment_maps:Rp,lights_fragment_end:Pp,logdepthbuf_fragment:Dp,logdepthbuf_pars_fragment:Lp,logdepthbuf_pars_vertex:Ip,logdepthbuf_vertex:zp,map_fragment:Up,map_pars_fragment:Np,map_particle_fragment:Fp,map_particle_pars_fragment:Bp,metalnessmap_fragment:Op,metalnessmap_pars_fragment:kp,morphinstance_vertex:Hp,morphcolor_vertex:Vp,morphnormal_vertex:Gp,morphtarget_pars_vertex:Wp,morphtarget_vertex:Xp,normal_fragment_begin:Yp,normal_fragment_maps:qp,normal_pars_fragment:Zp,normal_pars_vertex:$p,normal_vertex:Kp,normalmap_pars_fragment:Jp,clearcoat_normal_fragment_begin:jp,clearcoat_normal_fragment_maps:Qp,clearcoat_pars_fragment:tm,iridescence_pars_fragment:em,opaque_fragment:nm,packing:im,premultiplied_alpha_fragment:sm,project_vertex:om,dithering_fragment:rm,dithering_pars_fragment:am,roughnessmap_fragment:lm,roughnessmap_pars_fragment:cm,shadowmap_pars_fragment:hm,shadowmap_pars_vertex:dm,shadowmap_vertex:um,shadowmask_pars_fragment:fm,skinbase_vertex:pm,skinning_pars_vertex:mm,skinning_vertex:gm,skinnormal_vertex:_m,specularmap_fragment:xm,specularmap_pars_fragment:vm,tonemapping_fragment:ym,tonemapping_pars_fragment:Mm,transmission_fragment:bm,transmission_pars_fragment:Sm,uv_pars_fragment:wm,uv_pars_vertex:Em,uv_vertex:Tm,worldpos_vertex:Am,background_vert:Cm,background_frag:Rm,backgroundCube_vert:Pm,backgroundCube_frag:Dm,cube_vert:Lm,cube_frag:Im,depth_vert:zm,depth_frag:Um,distanceRGBA_vert:Nm,distanceRGBA_frag:Fm,equirect_vert:Bm,equirect_frag:Om,linedashed_vert:km,linedashed_frag:Hm,meshbasic_vert:Vm,meshbasic_frag:Gm,meshlambert_vert:Wm,meshlambert_frag:Xm,meshmatcap_vert:Ym,meshmatcap_frag:qm,meshnormal_vert:Zm,meshnormal_frag:$m,meshphong_vert:Km,meshphong_frag:Jm,meshphysical_vert:jm,meshphysical_frag:Qm,meshtoon_vert:t0,meshtoon_frag:e0,points_vert:n0,points_frag:i0,shadow_vert:s0,shadow_frag:o0,sprite_vert:r0,sprite_frag:a0},at={common:{diffuse:{value:new St(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ht},alphaMap:{value:null},alphaMapTransform:{value:new Ht},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ht}},envmap:{envMap:{value:null},envMapRotation:{value:new Ht},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ht}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ht}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ht},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ht},normalScale:{value:new ut(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ht},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ht}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ht}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ht}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new St(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new St(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ht},alphaTest:{value:0},uvTransform:{value:new Ht}},sprite:{diffuse:{value:new St(16777215)},opacity:{value:1},center:{value:new ut(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ht},alphaMap:{value:null},alphaMapTransform:{value:new Ht},alphaTest:{value:0}}},Ln={basic:{uniforms:Ge([at.common,at.specularmap,at.envmap,at.aomap,at.lightmap,at.fog]),vertexShader:Xt.meshbasic_vert,fragmentShader:Xt.meshbasic_frag},lambert:{uniforms:Ge([at.common,at.specularmap,at.envmap,at.aomap,at.lightmap,at.emissivemap,at.bumpmap,at.normalmap,at.displacementmap,at.fog,at.lights,{emissive:{value:new St(0)}}]),vertexShader:Xt.meshlambert_vert,fragmentShader:Xt.meshlambert_frag},phong:{uniforms:Ge([at.common,at.specularmap,at.envmap,at.aomap,at.lightmap,at.emissivemap,at.bumpmap,at.normalmap,at.displacementmap,at.fog,at.lights,{emissive:{value:new St(0)},specular:{value:new St(1118481)},shininess:{value:30}}]),vertexShader:Xt.meshphong_vert,fragmentShader:Xt.meshphong_frag},standard:{uniforms:Ge([at.common,at.envmap,at.aomap,at.lightmap,at.emissivemap,at.bumpmap,at.normalmap,at.displacementmap,at.roughnessmap,at.metalnessmap,at.fog,at.lights,{emissive:{value:new St(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Xt.meshphysical_vert,fragmentShader:Xt.meshphysical_frag},toon:{uniforms:Ge([at.common,at.aomap,at.lightmap,at.emissivemap,at.bumpmap,at.normalmap,at.displacementmap,at.gradientmap,at.fog,at.lights,{emissive:{value:new St(0)}}]),vertexShader:Xt.meshtoon_vert,fragmentShader:Xt.meshtoon_frag},matcap:{uniforms:Ge([at.common,at.bumpmap,at.normalmap,at.displacementmap,at.fog,{matcap:{value:null}}]),vertexShader:Xt.meshmatcap_vert,fragmentShader:Xt.meshmatcap_frag},points:{uniforms:Ge([at.points,at.fog]),vertexShader:Xt.points_vert,fragmentShader:Xt.points_frag},dashed:{uniforms:Ge([at.common,at.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Xt.linedashed_vert,fragmentShader:Xt.linedashed_frag},depth:{uniforms:Ge([at.common,at.displacementmap]),vertexShader:Xt.depth_vert,fragmentShader:Xt.depth_frag},normal:{uniforms:Ge([at.common,at.bumpmap,at.normalmap,at.displacementmap,{opacity:{value:1}}]),vertexShader:Xt.meshnormal_vert,fragmentShader:Xt.meshnormal_frag},sprite:{uniforms:Ge([at.sprite,at.fog]),vertexShader:Xt.sprite_vert,fragmentShader:Xt.sprite_frag},background:{uniforms:{uvTransform:{value:new Ht},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Xt.background_vert,fragmentShader:Xt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ht}},vertexShader:Xt.backgroundCube_vert,fragmentShader:Xt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Xt.cube_vert,fragmentShader:Xt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Xt.equirect_vert,fragmentShader:Xt.equirect_frag},distanceRGBA:{uniforms:Ge([at.common,at.displacementmap,{referencePosition:{value:new A},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Xt.distanceRGBA_vert,fragmentShader:Xt.distanceRGBA_frag},shadow:{uniforms:Ge([at.lights,at.fog,{color:{value:new St(0)},opacity:{value:1}}]),vertexShader:Xt.shadow_vert,fragmentShader:Xt.shadow_frag}};Ln.physical={uniforms:Ge([Ln.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ht},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ht},clearcoatNormalScale:{value:new ut(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ht},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ht},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ht},sheen:{value:0},sheenColor:{value:new St(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ht},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ht},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ht},transmissionSamplerSize:{value:new ut},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ht},attenuationDistance:{value:0},attenuationColor:{value:new St(0)},specularColor:{value:new St(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ht},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ht},anisotropyVector:{value:new ut},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ht}}]),vertexShader:Xt.meshphysical_vert,fragmentShader:Xt.meshphysical_frag};const ko={r:0,b:0,g:0},Ei=new qe,l0=new se;function c0(s,t,e,n,i,o,r){const a=new St(0);let l=o===!0?0:1,c,h,d=null,u=0,f=null;function p(x){let y=x.isScene===!0?x.background:null;return y&&y.isTexture&&(y=(x.backgroundBlurriness>0?e:t).get(y)),y}function _(x){let y=!1;const v=p(x);v===null?m(a,l):v&&v.isColor&&(m(v,1),y=!0);const L=s.xr.getEnvironmentBlendMode();L==="additive"?n.buffers.color.setClear(0,0,0,1,r):L==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,r),(s.autoClear||y)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function g(x,y){const v=p(y);v&&(v.isCubeTexture||v.mapping===br)?(h===void 0&&(h=new bt(new vn(1,1,1),new vi({name:"BackgroundCubeMaterial",uniforms:Cs(Ln.backgroundCube.uniforms),vertexShader:Ln.backgroundCube.vertexShader,fragmentShader:Ln.backgroundCube.fragmentShader,side:Ke,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(L,E,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),Ei.copy(y.backgroundRotation),Ei.x*=-1,Ei.y*=-1,Ei.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(Ei.y*=-1,Ei.z*=-1),h.material.uniforms.envMap.value=v,h.material.uniforms.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(l0.makeRotationFromEuler(Ei)),h.material.toneMapped=ne.getTransfer(v.colorSpace)!==le,(d!==v||u!==v.version||f!==s.toneMapping)&&(h.material.needsUpdate=!0,d=v,u=v.version,f=s.toneMapping),h.layers.enableAll(),x.unshift(h,h.geometry,h.material,0,0,null)):v&&v.isTexture&&(c===void 0&&(c=new bt(new Jn(2,2),new vi({name:"BackgroundMaterial",uniforms:Cs(Ln.background.uniforms),vertexShader:Ln.background.vertexShader,fragmentShader:Ln.background.fragmentShader,side:xi,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=v,c.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,c.material.toneMapped=ne.getTransfer(v.colorSpace)!==le,v.matrixAutoUpdate===!0&&v.updateMatrix(),c.material.uniforms.uvTransform.value.copy(v.matrix),(d!==v||u!==v.version||f!==s.toneMapping)&&(c.material.needsUpdate=!0,d=v,u=v.version,f=s.toneMapping),c.layers.enableAll(),x.unshift(c,c.geometry,c.material,0,0,null))}function m(x,y){x.getRGB(ko,Md(s)),n.buffers.color.setClear(ko.r,ko.g,ko.b,y,r)}return{getClearColor:function(){return a},setClearColor:function(x,y=1){a.set(x),l=y,m(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(x){l=x,m(a,l)},render:_,addToRenderList:g}}function h0(s,t){const e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=u(null);let o=i,r=!1;function a(M,D,G,R,N){let I=!1;const k=d(R,G,D);o!==k&&(o=k,c(o.object)),I=f(M,R,G,N),I&&p(M,R,G,N),N!==null&&t.update(N,s.ELEMENT_ARRAY_BUFFER),(I||r)&&(r=!1,v(M,D,G,R),N!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(N).buffer))}function l(){return s.createVertexArray()}function c(M){return s.bindVertexArray(M)}function h(M){return s.deleteVertexArray(M)}function d(M,D,G){const R=G.wireframe===!0;let N=n[M.id];N===void 0&&(N={},n[M.id]=N);let I=N[D.id];I===void 0&&(I={},N[D.id]=I);let k=I[R];return k===void 0&&(k=u(l()),I[R]=k),k}function u(M){const D=[],G=[],R=[];for(let N=0;N<e;N++)D[N]=0,G[N]=0,R[N]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:D,enabledAttributes:G,attributeDivisors:R,object:M,attributes:{},index:null}}function f(M,D,G,R){const N=o.attributes,I=D.attributes;let k=0;const B=G.getAttributes();for(const W in B)if(B[W].location>=0){const et=N[W];let it=I[W];if(it===void 0&&(W==="instanceMatrix"&&M.instanceMatrix&&(it=M.instanceMatrix),W==="instanceColor"&&M.instanceColor&&(it=M.instanceColor)),et===void 0||et.attribute!==it||it&&et.data!==it.data)return!0;k++}return o.attributesNum!==k||o.index!==R}function p(M,D,G,R){const N={},I=D.attributes;let k=0;const B=G.getAttributes();for(const W in B)if(B[W].location>=0){let et=I[W];et===void 0&&(W==="instanceMatrix"&&M.instanceMatrix&&(et=M.instanceMatrix),W==="instanceColor"&&M.instanceColor&&(et=M.instanceColor));const it={};it.attribute=et,et&&et.data&&(it.data=et.data),N[W]=it,k++}o.attributes=N,o.attributesNum=k,o.index=R}function _(){const M=o.newAttributes;for(let D=0,G=M.length;D<G;D++)M[D]=0}function g(M){m(M,0)}function m(M,D){const G=o.newAttributes,R=o.enabledAttributes,N=o.attributeDivisors;G[M]=1,R[M]===0&&(s.enableVertexAttribArray(M),R[M]=1),N[M]!==D&&(s.vertexAttribDivisor(M,D),N[M]=D)}function x(){const M=o.newAttributes,D=o.enabledAttributes;for(let G=0,R=D.length;G<R;G++)D[G]!==M[G]&&(s.disableVertexAttribArray(G),D[G]=0)}function y(M,D,G,R,N,I,k){k===!0?s.vertexAttribIPointer(M,D,G,N,I):s.vertexAttribPointer(M,D,G,R,N,I)}function v(M,D,G,R){_();const N=R.attributes,I=G.getAttributes(),k=D.defaultAttributeValues;for(const B in I){const W=I[B];if(W.location>=0){let K=N[B];if(K===void 0&&(B==="instanceMatrix"&&M.instanceMatrix&&(K=M.instanceMatrix),B==="instanceColor"&&M.instanceColor&&(K=M.instanceColor)),K!==void 0){const et=K.normalized,it=K.itemSize,ht=t.get(K);if(ht===void 0)continue;const Pt=ht.buffer,Z=ht.type,tt=ht.bytesPerElement,gt=Z===s.INT||Z===s.UNSIGNED_INT||K.gpuType===wl;if(K.isInterleavedBufferAttribute){const rt=K.data,At=rt.stride,Nt=K.offset;if(rt.isInstancedInterleavedBuffer){for(let Bt=0;Bt<W.locationSize;Bt++)m(W.location+Bt,rt.meshPerAttribute);M.isInstancedMesh!==!0&&R._maxInstanceCount===void 0&&(R._maxInstanceCount=rt.meshPerAttribute*rt.count)}else for(let Bt=0;Bt<W.locationSize;Bt++)g(W.location+Bt);s.bindBuffer(s.ARRAY_BUFFER,Pt);for(let Bt=0;Bt<W.locationSize;Bt++)y(W.location+Bt,it/W.locationSize,Z,et,At*tt,(Nt+it/W.locationSize*Bt)*tt,gt)}else{if(K.isInstancedBufferAttribute){for(let rt=0;rt<W.locationSize;rt++)m(W.location+rt,K.meshPerAttribute);M.isInstancedMesh!==!0&&R._maxInstanceCount===void 0&&(R._maxInstanceCount=K.meshPerAttribute*K.count)}else for(let rt=0;rt<W.locationSize;rt++)g(W.location+rt);s.bindBuffer(s.ARRAY_BUFFER,Pt);for(let rt=0;rt<W.locationSize;rt++)y(W.location+rt,it/W.locationSize,Z,et,it*tt,it/W.locationSize*rt*tt,gt)}}else if(k!==void 0){const et=k[B];if(et!==void 0)switch(et.length){case 2:s.vertexAttrib2fv(W.location,et);break;case 3:s.vertexAttrib3fv(W.location,et);break;case 4:s.vertexAttrib4fv(W.location,et);break;default:s.vertexAttrib1fv(W.location,et)}}}}x()}function L(){P();for(const M in n){const D=n[M];for(const G in D){const R=D[G];for(const N in R)h(R[N].object),delete R[N];delete D[G]}delete n[M]}}function E(M){if(n[M.id]===void 0)return;const D=n[M.id];for(const G in D){const R=D[G];for(const N in R)h(R[N].object),delete R[N];delete D[G]}delete n[M.id]}function T(M){for(const D in n){const G=n[D];if(G[M.id]===void 0)continue;const R=G[M.id];for(const N in R)h(R[N].object),delete R[N];delete G[M.id]}}function P(){b(),r=!0,o!==i&&(o=i,c(o.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:a,reset:P,resetDefaultState:b,dispose:L,releaseStatesOfGeometry:E,releaseStatesOfProgram:T,initAttributes:_,enableAttribute:g,disableUnusedAttributes:x}}function d0(s,t,e){let n;function i(c){n=c}function o(c,h){s.drawArrays(n,c,h),e.update(h,n,1)}function r(c,h,d){d!==0&&(s.drawArraysInstanced(n,c,h,d),e.update(h,n,d))}function a(c,h,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,d);let f=0;for(let p=0;p<d;p++)f+=h[p];e.update(f,n,1)}function l(c,h,d,u){if(d===0)return;const f=t.get("WEBGL_multi_draw");if(f===null)for(let p=0;p<c.length;p++)r(c[p],h[p],u[p]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,h,0,u,0,d);let p=0;for(let _=0;_<d;_++)p+=h[_]*u[_];e.update(p,n,1)}}this.setMode=i,this.render=o,this.renderInstances=r,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function u0(s,t,e,n){let i;function o(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const T=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function r(T){return!(T!==Tn&&n.convert(T)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(T){const P=T===_o&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(T!==Qn&&n.convert(T)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==Un&&!P)}function l(T){if(T==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const d=e.logarithmicDepthBuffer===!0,u=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=s.getParameter(s.MAX_TEXTURE_SIZE),g=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),m=s.getParameter(s.MAX_VERTEX_ATTRIBS),x=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),y=s.getParameter(s.MAX_VARYING_VECTORS),v=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),L=p>0,E=s.getParameter(s.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:o,getMaxPrecision:l,textureFormatReadable:r,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:d,reverseDepthBuffer:u,maxTextures:f,maxVertexTextures:p,maxTextureSize:_,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:x,maxVaryings:y,maxFragmentUniforms:v,vertexTextures:L,maxSamples:E}}function f0(s){const t=this;let e=null,n=0,i=!1,o=!1;const r=new Ci,a=new Ht,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){const f=d.length!==0||u||n!==0||i;return i=u,n=d.length,f},this.beginShadows=function(){o=!0,h(null)},this.endShadows=function(){o=!1},this.setGlobalState=function(d,u){e=h(d,u,0)},this.setState=function(d,u,f){const p=d.clippingPlanes,_=d.clipIntersection,g=d.clipShadows,m=s.get(d);if(!i||p===null||p.length===0||o&&!g)o?h(null):c();else{const x=o?0:n,y=x*4;let v=m.clippingState||null;l.value=v,v=h(p,u,y,f);for(let L=0;L!==y;++L)v[L]=e[L];m.clippingState=v,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=x}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(d,u,f,p){const _=d!==null?d.length:0;let g=null;if(_!==0){if(g=l.value,p!==!0||g===null){const m=f+_*4,x=u.matrixWorldInverse;a.getNormalMatrix(x),(g===null||g.length<m)&&(g=new Float32Array(m));for(let y=0,v=f;y!==_;++y,v+=4)r.copy(d[y]).applyMatrix4(x,a),r.normal.toArray(g,v),g[v+3]=r.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,g}}function p0(s){let t=new WeakMap;function e(r,a){return a===Ra?r.mapping=ws:a===Pa&&(r.mapping=Es),r}function n(r){if(r&&r.isTexture){const a=r.mapping;if(a===Ra||a===Pa)if(t.has(r)){const l=t.get(r).texture;return e(l,r.mapping)}else{const l=r.image;if(l&&l.height>0){const c=new Ef(l.height);return c.fromEquirectangularTexture(s,r),t.set(r,c),r.addEventListener("dispose",i),e(c.texture,r.mapping)}else return null}}return r}function i(r){const a=r.target;a.removeEventListener("dispose",i);const l=t.get(a);l!==void 0&&(t.delete(a),l.dispose())}function o(){t=new WeakMap}return{get:n,dispose:o}}class Ed extends bd{constructor(t=-1,e=1,n=1,i=-1,o=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=o,this.far=r,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,o,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=o,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let o=n-t,r=n+t,a=i+e,l=i-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;o+=c*this.view.offsetX,r=o+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(o,r,a,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const ms=4,Fc=[.125,.215,.35,.446,.526,.582],Di=20,Qr=new Ed,Bc=new St;let ta=null,ea=0,na=0,ia=!1;const Ri=(1+Math.sqrt(5))/2,ss=1/Ri,Oc=[new A(-Ri,ss,0),new A(Ri,ss,0),new A(-ss,0,Ri),new A(ss,0,Ri),new A(0,Ri,-ss),new A(0,Ri,ss),new A(-1,1,-1),new A(1,1,-1),new A(-1,1,1),new A(1,1,1)];class kc{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,i=100){ta=this._renderer.getRenderTarget(),ea=this._renderer.getActiveCubeFace(),na=this._renderer.getActiveMipmapLevel(),ia=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const o=this._allocateTargets();return o.depthBuffer=!0,this._sceneToCubeUV(t,n,i,o),e>0&&this._blur(o,0,0,e),this._applyPMREM(o),this._cleanup(o),o}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Gc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Vc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(ta,ea,na),this._renderer.xr.enabled=ia,t.scissorTest=!1,Ho(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===ws||t.mapping===Es?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),ta=this._renderer.getRenderTarget(),ea=this._renderer.getActiveCubeFace(),na=this._renderer.getActiveMipmapLevel(),ia=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:zn,minFilter:zn,generateMipmaps:!1,type:_o,format:Tn,colorSpace:Rs,depthBuffer:!1},i=Hc(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Hc(t,e,n);const{_lodMax:o}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=m0(o)),this._blurMaterial=g0(o,t,e)}return i}_compileMaterial(t){const e=new bt(this._lodPlanes[0],t);this._renderer.compile(e,Qr)}_sceneToCubeUV(t,e,n,i){const a=new _n(90,1,e,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,u=h.toneMapping;h.getClearColor(Bc),h.toneMapping=pi,h.autoClear=!1;const f=new Le({name:"PMREM.Background",side:Ke,depthWrite:!1,depthTest:!1}),p=new bt(new vn,f);let _=!1;const g=t.background;g?g.isColor&&(f.color.copy(g),t.background=null,_=!0):(f.color.copy(Bc),_=!0);for(let m=0;m<6;m++){const x=m%3;x===0?(a.up.set(0,l[m],0),a.lookAt(c[m],0,0)):x===1?(a.up.set(0,0,l[m]),a.lookAt(0,c[m],0)):(a.up.set(0,l[m],0),a.lookAt(0,0,c[m]));const y=this._cubeSize;Ho(i,x*y,m>2?y:0,y,y),h.setRenderTarget(i),_&&h.render(p,a),h.render(t,a)}p.geometry.dispose(),p.material.dispose(),h.toneMapping=u,h.autoClear=d,t.background=g}_textureToCubeUV(t,e){const n=this._renderer,i=t.mapping===ws||t.mapping===Es;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=Gc()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Vc());const o=i?this._cubemapMaterial:this._equirectMaterial,r=new bt(this._lodPlanes[0],o),a=o.uniforms;a.envMap.value=t;const l=this._cubeSize;Ho(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(r,Qr)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const i=this._lodPlanes.length;for(let o=1;o<i;o++){const r=Math.sqrt(this._sigmas[o]*this._sigmas[o]-this._sigmas[o-1]*this._sigmas[o-1]),a=Oc[(i-o-1)%Oc.length];this._blur(t,o-1,o,r,a)}e.autoClear=n}_blur(t,e,n,i,o){const r=this._pingPongRenderTarget;this._halfBlur(t,r,e,n,i,"latitudinal",o),this._halfBlur(r,t,n,n,i,"longitudinal",o)}_halfBlur(t,e,n,i,o,r,a){const l=this._renderer,c=this._blurMaterial;r!=="latitudinal"&&r!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,d=new bt(this._lodPlanes[i],c),u=c.uniforms,f=this._sizeLods[n]-1,p=isFinite(o)?Math.PI/(2*f):2*Math.PI/(2*Di-1),_=o/p,g=isFinite(o)?1+Math.floor(h*_):Di;g>Di&&console.warn(`sigmaRadians, ${o}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${Di}`);const m=[];let x=0;for(let T=0;T<Di;++T){const P=T/_,b=Math.exp(-P*P/2);m.push(b),T===0?x+=b:T<g&&(x+=2*b)}for(let T=0;T<m.length;T++)m[T]=m[T]/x;u.envMap.value=t.texture,u.samples.value=g,u.weights.value=m,u.latitudinal.value=r==="latitudinal",a&&(u.poleAxis.value=a);const{_lodMax:y}=this;u.dTheta.value=p,u.mipInt.value=y-n;const v=this._sizeLods[i],L=3*v*(i>y-ms?i-y+ms:0),E=4*(this._cubeSize-v);Ho(e,L,E,3*v,2*v),l.setRenderTarget(e),l.render(d,Qr)}}function m0(s){const t=[],e=[],n=[];let i=s;const o=s-ms+1+Fc.length;for(let r=0;r<o;r++){const a=Math.pow(2,i);e.push(a);let l=1/a;r>s-ms?l=Fc[r-s+ms-1]:r===0&&(l=0),n.push(l);const c=1/(a-2),h=-c,d=1+c,u=[h,h,d,h,d,d,h,h,d,d,h,d],f=6,p=6,_=3,g=2,m=1,x=new Float32Array(_*p*f),y=new Float32Array(g*p*f),v=new Float32Array(m*p*f);for(let E=0;E<f;E++){const T=E%3*2/3-1,P=E>2?0:-1,b=[T,P,0,T+2/3,P,0,T+2/3,P+1,0,T,P,0,T+2/3,P+1,0,T,P+1,0];x.set(b,_*p*E),y.set(u,g*p*E);const M=[E,E,E,E,E,E];v.set(M,m*p*E)}const L=new we;L.setAttribute("position",new Je(x,_)),L.setAttribute("uv",new Je(y,g)),L.setAttribute("faceIndex",new Je(v,m)),t.push(L),i>ms&&i--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Hc(s,t,e){const n=new ki(s,t,e);return n.texture.mapping=br,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ho(s,t,e,n,i){s.viewport.set(t,e,n,i),s.scissor.set(t,e,n,i)}function g0(s,t,e){const n=new Float32Array(Di),i=new A(0,1,0);return new vi({name:"SphericalGaussianBlur",defines:{n:Di,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:Ll(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:fi,depthTest:!1,depthWrite:!1})}function Vc(){return new vi({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ll(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:fi,depthTest:!1,depthWrite:!1})}function Gc(){return new vi({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ll(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:fi,depthTest:!1,depthWrite:!1})}function Ll(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function _0(s){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){const l=a.mapping,c=l===Ra||l===Pa,h=l===ws||l===Es;if(c||h){let d=t.get(a);const u=d!==void 0?d.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==u)return e===null&&(e=new kc(s)),d=c?e.fromEquirectangular(a,d):e.fromCubemap(a,d),d.texture.pmremVersion=a.pmremVersion,t.set(a,d),d.texture;if(d!==void 0)return d.texture;{const f=a.image;return c&&f&&f.height>0||h&&f&&i(f)?(e===null&&(e=new kc(s)),d=c?e.fromEquirectangular(a):e.fromCubemap(a),d.texture.pmremVersion=a.pmremVersion,t.set(a,d),a.addEventListener("dispose",o),d.texture):null}}}return a}function i(a){let l=0;const c=6;for(let h=0;h<c;h++)a[h]!==void 0&&l++;return l===c}function o(a){const l=a.target;l.removeEventListener("dispose",o);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function r(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:r}}function x0(s){const t={};function e(n){if(t[n]!==void 0)return t[n];let i;switch(n){case"WEBGL_depth_texture":i=s.getExtension("WEBGL_depth_texture")||s.getExtension("MOZ_WEBGL_depth_texture")||s.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=s.getExtension("EXT_texture_filter_anisotropic")||s.getExtension("MOZ_EXT_texture_filter_anisotropic")||s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=s.getExtension("WEBGL_compressed_texture_s3tc")||s.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=s.getExtension("WEBGL_compressed_texture_pvrtc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=s.getExtension(n)}return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const i=e(n);return i===null&&Zs("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function v0(s,t,e,n){const i={},o=new WeakMap;function r(d){const u=d.target;u.index!==null&&t.remove(u.index);for(const p in u.attributes)t.remove(u.attributes[p]);for(const p in u.morphAttributes){const _=u.morphAttributes[p];for(let g=0,m=_.length;g<m;g++)t.remove(_[g])}u.removeEventListener("dispose",r),delete i[u.id];const f=o.get(u);f&&(t.remove(f),o.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function a(d,u){return i[u.id]===!0||(u.addEventListener("dispose",r),i[u.id]=!0,e.memory.geometries++),u}function l(d){const u=d.attributes;for(const p in u)t.update(u[p],s.ARRAY_BUFFER);const f=d.morphAttributes;for(const p in f){const _=f[p];for(let g=0,m=_.length;g<m;g++)t.update(_[g],s.ARRAY_BUFFER)}}function c(d){const u=[],f=d.index,p=d.attributes.position;let _=0;if(f!==null){const x=f.array;_=f.version;for(let y=0,v=x.length;y<v;y+=3){const L=x[y+0],E=x[y+1],T=x[y+2];u.push(L,E,E,T,T,L)}}else if(p!==void 0){const x=p.array;_=p.version;for(let y=0,v=x.length/3-1;y<v;y+=3){const L=y+0,E=y+1,T=y+2;u.push(L,E,E,T,T,L)}}else return;const g=new(pd(u)?yd:vd)(u,1);g.version=_;const m=o.get(d);m&&t.remove(m),o.set(d,g)}function h(d){const u=o.get(d);if(u){const f=d.index;f!==null&&u.version<f.version&&c(d)}else c(d);return o.get(d)}return{get:a,update:l,getWireframeAttribute:h}}function y0(s,t,e){let n;function i(u){n=u}let o,r;function a(u){o=u.type,r=u.bytesPerElement}function l(u,f){s.drawElements(n,f,o,u*r),e.update(f,n,1)}function c(u,f,p){p!==0&&(s.drawElementsInstanced(n,f,o,u*r,p),e.update(f,n,p))}function h(u,f,p){if(p===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,o,u,0,p);let g=0;for(let m=0;m<p;m++)g+=f[m];e.update(g,n,1)}function d(u,f,p,_){if(p===0)return;const g=t.get("WEBGL_multi_draw");if(g===null)for(let m=0;m<u.length;m++)c(u[m]/r,f[m],_[m]);else{g.multiDrawElementsInstancedWEBGL(n,f,0,o,u,0,_,0,p);let m=0;for(let x=0;x<p;x++)m+=f[x]*_[x];e.update(m,n,1)}}this.setMode=i,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=d}function M0(s){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(o,r,a){switch(e.calls++,r){case s.TRIANGLES:e.triangles+=a*(o/3);break;case s.LINES:e.lines+=a*(o/2);break;case s.LINE_STRIP:e.lines+=a*(o-1);break;case s.LINE_LOOP:e.lines+=a*o;break;case s.POINTS:e.points+=a*o;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",r);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function b0(s,t,e){const n=new WeakMap,i=new ye;function o(r,a,l){const c=r.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,d=h!==void 0?h.length:0;let u=n.get(a);if(u===void 0||u.count!==d){let M=function(){P.dispose(),n.delete(a),a.removeEventListener("dispose",M)};var f=M;u!==void 0&&u.texture.dispose();const p=a.morphAttributes.position!==void 0,_=a.morphAttributes.normal!==void 0,g=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],x=a.morphAttributes.normal||[],y=a.morphAttributes.color||[];let v=0;p===!0&&(v=1),_===!0&&(v=2),g===!0&&(v=3);let L=a.attributes.position.count*v,E=1;L>t.maxTextureSize&&(E=Math.ceil(L/t.maxTextureSize),L=t.maxTextureSize);const T=new Float32Array(L*E*4*d),P=new gd(T,L,E,d);P.type=Un,P.needsUpdate=!0;const b=v*4;for(let D=0;D<d;D++){const G=m[D],R=x[D],N=y[D],I=L*E*4*D;for(let k=0;k<G.count;k++){const B=k*b;p===!0&&(i.fromBufferAttribute(G,k),T[I+B+0]=i.x,T[I+B+1]=i.y,T[I+B+2]=i.z,T[I+B+3]=0),_===!0&&(i.fromBufferAttribute(R,k),T[I+B+4]=i.x,T[I+B+5]=i.y,T[I+B+6]=i.z,T[I+B+7]=0),g===!0&&(i.fromBufferAttribute(N,k),T[I+B+8]=i.x,T[I+B+9]=i.y,T[I+B+10]=i.z,T[I+B+11]=N.itemSize===4?i.w:1)}}u={count:d,texture:P,size:new ut(L,E)},n.set(a,u),a.addEventListener("dispose",M)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",r.morphTexture,e);else{let p=0;for(let g=0;g<c.length;g++)p+=c[g];const _=a.morphTargetsRelative?1:1-p;l.getUniforms().setValue(s,"morphTargetBaseInfluence",_),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",u.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",u.size)}return{update:o}}function S0(s,t,e,n){let i=new WeakMap;function o(l){const c=n.render.frame,h=l.geometry,d=t.get(l,h);if(i.get(d)!==c&&(t.update(d),i.set(d,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),i.get(l)!==c&&(e.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,s.ARRAY_BUFFER),i.set(l,c))),l.isSkinnedMesh){const u=l.skeleton;i.get(u)!==c&&(u.update(),i.set(u,c))}return d}function r(){i=new WeakMap}function a(l){const c=l.target;c.removeEventListener("dispose",a),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:o,dispose:r}}class Td extends He{constructor(t,e,n,i,o,r,a,l,c,h=ys){if(h!==ys&&h!==As)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===ys&&(n=Oi),n===void 0&&h===As&&(n=Ts),super(null,i,o,r,a,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:an,this.minFilter=l!==void 0?l:an,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const Ad=new He,Wc=new Td(1,1),Cd=new gd,Rd=new lf,Pd=new Sd,Xc=[],Yc=[],qc=new Float32Array(16),Zc=new Float32Array(9),$c=new Float32Array(4);function Ls(s,t,e){const n=s[0];if(n<=0||n>0)return s;const i=t*e;let o=Xc[i];if(o===void 0&&(o=new Float32Array(i),Xc[i]=o),t!==0){n.toArray(o,0);for(let r=1,a=0;r!==t;++r)a+=e,s[r].toArray(o,a)}return o}function Ce(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function Re(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function wr(s,t){let e=Yc[t];e===void 0&&(e=new Int32Array(t),Yc[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function w0(s,t){const e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function E0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ce(e,t))return;s.uniform2fv(this.addr,t),Re(e,t)}}function T0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ce(e,t))return;s.uniform3fv(this.addr,t),Re(e,t)}}function A0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ce(e,t))return;s.uniform4fv(this.addr,t),Re(e,t)}}function C0(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ce(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Re(e,t)}else{if(Ce(e,n))return;$c.set(n),s.uniformMatrix2fv(this.addr,!1,$c),Re(e,n)}}function R0(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ce(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Re(e,t)}else{if(Ce(e,n))return;Zc.set(n),s.uniformMatrix3fv(this.addr,!1,Zc),Re(e,n)}}function P0(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ce(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Re(e,t)}else{if(Ce(e,n))return;qc.set(n),s.uniformMatrix4fv(this.addr,!1,qc),Re(e,n)}}function D0(s,t){const e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function L0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ce(e,t))return;s.uniform2iv(this.addr,t),Re(e,t)}}function I0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ce(e,t))return;s.uniform3iv(this.addr,t),Re(e,t)}}function z0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ce(e,t))return;s.uniform4iv(this.addr,t),Re(e,t)}}function U0(s,t){const e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function N0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ce(e,t))return;s.uniform2uiv(this.addr,t),Re(e,t)}}function F0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ce(e,t))return;s.uniform3uiv(this.addr,t),Re(e,t)}}function B0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ce(e,t))return;s.uniform4uiv(this.addr,t),Re(e,t)}}function O0(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let o;this.type===s.SAMPLER_2D_SHADOW?(Wc.compareFunction=fd,o=Wc):o=Ad,e.setTexture2D(t||o,i)}function k0(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||Rd,i)}function H0(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTextureCube(t||Pd,i)}function V0(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||Cd,i)}function G0(s){switch(s){case 5126:return w0;case 35664:return E0;case 35665:return T0;case 35666:return A0;case 35674:return C0;case 35675:return R0;case 35676:return P0;case 5124:case 35670:return D0;case 35667:case 35671:return L0;case 35668:case 35672:return I0;case 35669:case 35673:return z0;case 5125:return U0;case 36294:return N0;case 36295:return F0;case 36296:return B0;case 35678:case 36198:case 36298:case 36306:case 35682:return O0;case 35679:case 36299:case 36307:return k0;case 35680:case 36300:case 36308:case 36293:return H0;case 36289:case 36303:case 36311:case 36292:return V0}}function W0(s,t){s.uniform1fv(this.addr,t)}function X0(s,t){const e=Ls(t,this.size,2);s.uniform2fv(this.addr,e)}function Y0(s,t){const e=Ls(t,this.size,3);s.uniform3fv(this.addr,e)}function q0(s,t){const e=Ls(t,this.size,4);s.uniform4fv(this.addr,e)}function Z0(s,t){const e=Ls(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function $0(s,t){const e=Ls(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function K0(s,t){const e=Ls(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function J0(s,t){s.uniform1iv(this.addr,t)}function j0(s,t){s.uniform2iv(this.addr,t)}function Q0(s,t){s.uniform3iv(this.addr,t)}function tg(s,t){s.uniform4iv(this.addr,t)}function eg(s,t){s.uniform1uiv(this.addr,t)}function ng(s,t){s.uniform2uiv(this.addr,t)}function ig(s,t){s.uniform3uiv(this.addr,t)}function sg(s,t){s.uniform4uiv(this.addr,t)}function og(s,t,e){const n=this.cache,i=t.length,o=wr(e,i);Ce(n,o)||(s.uniform1iv(this.addr,o),Re(n,o));for(let r=0;r!==i;++r)e.setTexture2D(t[r]||Ad,o[r])}function rg(s,t,e){const n=this.cache,i=t.length,o=wr(e,i);Ce(n,o)||(s.uniform1iv(this.addr,o),Re(n,o));for(let r=0;r!==i;++r)e.setTexture3D(t[r]||Rd,o[r])}function ag(s,t,e){const n=this.cache,i=t.length,o=wr(e,i);Ce(n,o)||(s.uniform1iv(this.addr,o),Re(n,o));for(let r=0;r!==i;++r)e.setTextureCube(t[r]||Pd,o[r])}function lg(s,t,e){const n=this.cache,i=t.length,o=wr(e,i);Ce(n,o)||(s.uniform1iv(this.addr,o),Re(n,o));for(let r=0;r!==i;++r)e.setTexture2DArray(t[r]||Cd,o[r])}function cg(s){switch(s){case 5126:return W0;case 35664:return X0;case 35665:return Y0;case 35666:return q0;case 35674:return Z0;case 35675:return $0;case 35676:return K0;case 5124:case 35670:return J0;case 35667:case 35671:return j0;case 35668:case 35672:return Q0;case 35669:case 35673:return tg;case 5125:return eg;case 36294:return ng;case 36295:return ig;case 36296:return sg;case 35678:case 36198:case 36298:case 36306:case 35682:return og;case 35679:case 36299:case 36307:return rg;case 35680:case 36300:case 36308:case 36293:return ag;case 36289:case 36303:case 36311:case 36292:return lg}}class hg{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=G0(e.type)}}class dg{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=cg(e.type)}}class ug{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const i=this.seq;for(let o=0,r=i.length;o!==r;++o){const a=i[o];a.setValue(t,e[a.id],n)}}}const sa=/(\w+)(\])?(\[|\.)?/g;function Kc(s,t){s.seq.push(t),s.map[t.id]=t}function fg(s,t,e){const n=s.name,i=n.length;for(sa.lastIndex=0;;){const o=sa.exec(n),r=sa.lastIndex;let a=o[1];const l=o[2]==="]",c=o[3];if(l&&(a=a|0),c===void 0||c==="["&&r+2===i){Kc(e,c===void 0?new hg(a,s,t):new dg(a,s,t));break}else{let d=e.map[a];d===void 0&&(d=new ug(a),Kc(e,d)),e=d}}}class sr{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){const o=t.getActiveUniform(e,i),r=t.getUniformLocation(e,o.name);fg(o,r,this)}}setValue(t,e,n,i){const o=this.map[e];o!==void 0&&o.setValue(t,n,i)}setOptional(t,e,n){const i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let o=0,r=e.length;o!==r;++o){const a=e[o],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,i)}}static seqWithValue(t,e){const n=[];for(let i=0,o=t.length;i!==o;++i){const r=t[i];r.id in e&&n.push(r)}return n}}function Jc(s,t,e){const n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}const pg=37297;let mg=0;function gg(s,t){const e=s.split(`
`),n=[],i=Math.max(t-6,0),o=Math.min(t+6,e.length);for(let r=i;r<o;r++){const a=r+1;n.push(`${a===t?">":" "} ${a}: ${e[r]}`)}return n.join(`
`)}const jc=new Ht;function _g(s){ne._getMatrix(jc,ne.workingColorSpace,s);const t=`mat3( ${jc.elements.map(e=>e.toFixed(4))} )`;switch(ne.getTransfer(s)){case Sr:return[t,"LinearTransferOETF"];case le:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function Qc(s,t,e){const n=s.getShaderParameter(t,s.COMPILE_STATUS),i=s.getShaderInfoLog(t).trim();if(n&&i==="")return"";const o=/ERROR: 0:(\d+)/.exec(i);if(o){const r=parseInt(o[1]);return e.toUpperCase()+`

`+i+`

`+gg(s.getShaderSource(t),r)}else return i}function xg(s,t){const e=_g(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function vg(s,t){let e;switch(t){case Uu:e="Linear";break;case Nu:e="Reinhard";break;case Fu:e="Cineon";break;case ed:e="ACESFilmic";break;case Ou:e="AgX";break;case ku:e="Neutral";break;case Bu:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const Vo=new A;function yg(){ne.getLuminanceCoefficients(Vo);const s=Vo.x.toFixed(4),t=Vo.y.toFixed(4),e=Vo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Mg(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter($s).join(`
`)}function bg(s){const t=[];for(const e in s){const n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Sg(s,t){const e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const o=s.getActiveAttrib(t,i),r=o.name;let a=1;o.type===s.FLOAT_MAT2&&(a=2),o.type===s.FLOAT_MAT3&&(a=3),o.type===s.FLOAT_MAT4&&(a=4),e[r]={type:o.type,location:s.getAttribLocation(t,r),locationSize:a}}return e}function $s(s){return s!==""}function th(s,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function eh(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const wg=/^[ \t]*#include +<([\w\d./]+)>/gm;function al(s){return s.replace(wg,Tg)}const Eg=new Map;function Tg(s,t){let e=Xt[t];if(e===void 0){const n=Eg.get(t);if(n!==void 0)e=Xt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return al(e)}const Ag=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function nh(s){return s.replace(Ag,Cg)}function Cg(s,t,e,n){let i="";for(let o=parseInt(t);o<parseInt(e);o++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+o+" ]").replace(/UNROLLED_LOOP_INDEX/g,o);return i}function ih(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function Rg(s){let t="SHADOWMAP_TYPE_BASIC";return s.shadowMapType===Qh?t="SHADOWMAP_TYPE_PCF":s.shadowMapType===td?t="SHADOWMAP_TYPE_PCF_SOFT":s.shadowMapType===Xn&&(t="SHADOWMAP_TYPE_VSM"),t}function Pg(s){let t="ENVMAP_TYPE_CUBE";if(s.envMap)switch(s.envMapMode){case ws:case Es:t="ENVMAP_TYPE_CUBE";break;case br:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Dg(s){let t="ENVMAP_MODE_REFLECTION";if(s.envMap)switch(s.envMapMode){case Es:t="ENVMAP_MODE_REFRACTION";break}return t}function Lg(s){let t="ENVMAP_BLENDING_NONE";if(s.envMap)switch(s.combine){case Sl:t="ENVMAP_BLENDING_MULTIPLY";break;case Iu:t="ENVMAP_BLENDING_MIX";break;case zu:t="ENVMAP_BLENDING_ADD";break}return t}function Ig(s){const t=s.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function zg(s,t,e,n){const i=s.getContext(),o=e.defines;let r=e.vertexShader,a=e.fragmentShader;const l=Rg(e),c=Pg(e),h=Dg(e),d=Lg(e),u=Ig(e),f=Mg(e),p=bg(o),_=i.createProgram();let g,m,x=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter($s).join(`
`),g.length>0&&(g+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter($s).join(`
`),m.length>0&&(m+=`
`)):(g=[ih(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter($s).join(`
`),m=[ih(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+d:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==pi?"#define TONE_MAPPING":"",e.toneMapping!==pi?Xt.tonemapping_pars_fragment:"",e.toneMapping!==pi?vg("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Xt.colorspace_pars_fragment,xg("linearToOutputTexel",e.outputColorSpace),yg(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter($s).join(`
`)),r=al(r),r=th(r,e),r=eh(r,e),a=al(a),a=th(a,e),a=eh(a,e),r=nh(r),a=nh(a),e.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,g=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,m=["#define varying in",e.glslVersion===gc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===gc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const y=x+g+r,v=x+m+a,L=Jc(i,i.VERTEX_SHADER,y),E=Jc(i,i.FRAGMENT_SHADER,v);i.attachShader(_,L),i.attachShader(_,E),e.index0AttributeName!==void 0?i.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&i.bindAttribLocation(_,0,"position"),i.linkProgram(_);function T(D){if(s.debug.checkShaderErrors){const G=i.getProgramInfoLog(_).trim(),R=i.getShaderInfoLog(L).trim(),N=i.getShaderInfoLog(E).trim();let I=!0,k=!0;if(i.getProgramParameter(_,i.LINK_STATUS)===!1)if(I=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,_,L,E);else{const B=Qc(i,L,"vertex"),W=Qc(i,E,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(_,i.VALIDATE_STATUS)+`

Material Name: `+D.name+`
Material Type: `+D.type+`

Program Info Log: `+G+`
`+B+`
`+W)}else G!==""?console.warn("THREE.WebGLProgram: Program Info Log:",G):(R===""||N==="")&&(k=!1);k&&(D.diagnostics={runnable:I,programLog:G,vertexShader:{log:R,prefix:g},fragmentShader:{log:N,prefix:m}})}i.deleteShader(L),i.deleteShader(E),P=new sr(i,_),b=Sg(i,_)}let P;this.getUniforms=function(){return P===void 0&&T(this),P};let b;this.getAttributes=function(){return b===void 0&&T(this),b};let M=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=i.getProgramParameter(_,pg)),M},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=mg++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=L,this.fragmentShader=E,this}let Ug=0;class Ng{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,i=this._getShaderStage(e),o=this._getShaderStage(n),r=this._getShaderCacheForMaterial(t);return r.has(i)===!1&&(r.add(i),i.usedTimes++),r.has(o)===!1&&(r.add(o),o.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new Fg(t),e.set(t,n)),n}}class Fg{constructor(t){this.id=Ug++,this.code=t,this.usedTimes=0}}function Bg(s,t,e,n,i,o,r){const a=new _d,l=new Ng,c=new Set,h=[],d=i.logarithmicDepthBuffer,u=i.vertexTextures;let f=i.precision;const p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(b){return c.add(b),b===0?"uv":`uv${b}`}function g(b,M,D,G,R){const N=G.fog,I=R.geometry,k=b.isMeshStandardMaterial?G.environment:null,B=(b.isMeshStandardMaterial?e:t).get(b.envMap||k),W=B&&B.mapping===br?B.image.height:null,K=p[b.type];b.precision!==null&&(f=i.getMaxPrecision(b.precision),f!==b.precision&&console.warn("THREE.WebGLProgram.getParameters:",b.precision,"not supported, using",f,"instead."));const et=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,it=et!==void 0?et.length:0;let ht=0;I.morphAttributes.position!==void 0&&(ht=1),I.morphAttributes.normal!==void 0&&(ht=2),I.morphAttributes.color!==void 0&&(ht=3);let Pt,Z,tt,gt;if(K){const ae=Ln[K];Pt=ae.vertexShader,Z=ae.fragmentShader}else Pt=b.vertexShader,Z=b.fragmentShader,l.update(b),tt=l.getVertexShaderID(b),gt=l.getFragmentShaderID(b);const rt=s.getRenderTarget(),At=s.state.buffers.depth.getReversed(),Nt=R.isInstancedMesh===!0,Bt=R.isBatchedMesh===!0,pe=!!b.map,Zt=!!b.matcap,he=!!B,O=!!b.aoMap,hn=!!b.lightMap,Kt=!!b.bumpMap,Jt=!!b.normalMap,zt=!!b.displacementMap,me=!!b.emissiveMap,Lt=!!b.metalnessMap,C=!!b.roughnessMap,S=b.anisotropy>0,X=b.clearcoat>0,j=b.dispersion>0,nt=b.iridescence>0,J=b.sheen>0,Ct=b.transmission>0,dt=S&&!!b.anisotropyMap,_t=X&&!!b.clearcoatMap,ee=X&&!!b.clearcoatNormalMap,st=X&&!!b.clearcoatRoughnessMap,xt=nt&&!!b.iridescenceMap,Ut=nt&&!!b.iridescenceThicknessMap,Ot=J&&!!b.sheenColorMap,vt=J&&!!b.sheenRoughnessMap,jt=!!b.specularMap,Wt=!!b.specularColorMap,de=!!b.specularIntensityMap,F=Ct&&!!b.transmissionMap,ct=Ct&&!!b.thicknessMap,$=!!b.gradientMap,Q=!!b.alphaMap,mt=b.alphaTest>0,ft=!!b.alphaHash,Vt=!!b.extensions;let ve=pi;b.toneMapped&&(rt===null||rt.isXRRenderTarget===!0)&&(ve=s.toneMapping);const Ue={shaderID:K,shaderType:b.type,shaderName:b.name,vertexShader:Pt,fragmentShader:Z,defines:b.defines,customVertexShaderID:tt,customFragmentShaderID:gt,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:f,batching:Bt,batchingColor:Bt&&R._colorsTexture!==null,instancing:Nt,instancingColor:Nt&&R.instanceColor!==null,instancingMorph:Nt&&R.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:rt===null?s.outputColorSpace:rt.isXRRenderTarget===!0?rt.texture.colorSpace:Rs,alphaToCoverage:!!b.alphaToCoverage,map:pe,matcap:Zt,envMap:he,envMapMode:he&&B.mapping,envMapCubeUVHeight:W,aoMap:O,lightMap:hn,bumpMap:Kt,normalMap:Jt,displacementMap:u&&zt,emissiveMap:me,normalMapObjectSpace:Jt&&b.normalMapType===Wu,normalMapTangentSpace:Jt&&b.normalMapType===ud,metalnessMap:Lt,roughnessMap:C,anisotropy:S,anisotropyMap:dt,clearcoat:X,clearcoatMap:_t,clearcoatNormalMap:ee,clearcoatRoughnessMap:st,dispersion:j,iridescence:nt,iridescenceMap:xt,iridescenceThicknessMap:Ut,sheen:J,sheenColorMap:Ot,sheenRoughnessMap:vt,specularMap:jt,specularColorMap:Wt,specularIntensityMap:de,transmission:Ct,transmissionMap:F,thicknessMap:ct,gradientMap:$,opaque:b.transparent===!1&&b.blending===vs&&b.alphaToCoverage===!1,alphaMap:Q,alphaTest:mt,alphaHash:ft,combine:b.combine,mapUv:pe&&_(b.map.channel),aoMapUv:O&&_(b.aoMap.channel),lightMapUv:hn&&_(b.lightMap.channel),bumpMapUv:Kt&&_(b.bumpMap.channel),normalMapUv:Jt&&_(b.normalMap.channel),displacementMapUv:zt&&_(b.displacementMap.channel),emissiveMapUv:me&&_(b.emissiveMap.channel),metalnessMapUv:Lt&&_(b.metalnessMap.channel),roughnessMapUv:C&&_(b.roughnessMap.channel),anisotropyMapUv:dt&&_(b.anisotropyMap.channel),clearcoatMapUv:_t&&_(b.clearcoatMap.channel),clearcoatNormalMapUv:ee&&_(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:st&&_(b.clearcoatRoughnessMap.channel),iridescenceMapUv:xt&&_(b.iridescenceMap.channel),iridescenceThicknessMapUv:Ut&&_(b.iridescenceThicknessMap.channel),sheenColorMapUv:Ot&&_(b.sheenColorMap.channel),sheenRoughnessMapUv:vt&&_(b.sheenRoughnessMap.channel),specularMapUv:jt&&_(b.specularMap.channel),specularColorMapUv:Wt&&_(b.specularColorMap.channel),specularIntensityMapUv:de&&_(b.specularIntensityMap.channel),transmissionMapUv:F&&_(b.transmissionMap.channel),thicknessMapUv:ct&&_(b.thicknessMap.channel),alphaMapUv:Q&&_(b.alphaMap.channel),vertexTangents:!!I.attributes.tangent&&(Jt||S),vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,pointsUvs:R.isPoints===!0&&!!I.attributes.uv&&(pe||Q),fog:!!N,useFog:b.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:b.flatShading===!0,sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:d,reverseDepthBuffer:At,skinning:R.isSkinnedMesh===!0,morphTargets:I.morphAttributes.position!==void 0,morphNormals:I.morphAttributes.normal!==void 0,morphColors:I.morphAttributes.color!==void 0,morphTargetsCount:it,morphTextureStride:ht,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:b.dithering,shadowMapEnabled:s.shadowMap.enabled&&D.length>0,shadowMapType:s.shadowMap.type,toneMapping:ve,decodeVideoTexture:pe&&b.map.isVideoTexture===!0&&ne.getTransfer(b.map.colorSpace)===le,decodeVideoTextureEmissive:me&&b.emissiveMap.isVideoTexture===!0&&ne.getTransfer(b.emissiveMap.colorSpace)===le,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===De,flipSided:b.side===Ke,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:Vt&&b.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Vt&&b.extensions.multiDraw===!0||Bt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return Ue.vertexUv1s=c.has(1),Ue.vertexUv2s=c.has(2),Ue.vertexUv3s=c.has(3),c.clear(),Ue}function m(b){const M=[];if(b.shaderID?M.push(b.shaderID):(M.push(b.customVertexShaderID),M.push(b.customFragmentShaderID)),b.defines!==void 0)for(const D in b.defines)M.push(D),M.push(b.defines[D]);return b.isRawShaderMaterial===!1&&(x(M,b),y(M,b),M.push(s.outputColorSpace)),M.push(b.customProgramCacheKey),M.join()}function x(b,M){b.push(M.precision),b.push(M.outputColorSpace),b.push(M.envMapMode),b.push(M.envMapCubeUVHeight),b.push(M.mapUv),b.push(M.alphaMapUv),b.push(M.lightMapUv),b.push(M.aoMapUv),b.push(M.bumpMapUv),b.push(M.normalMapUv),b.push(M.displacementMapUv),b.push(M.emissiveMapUv),b.push(M.metalnessMapUv),b.push(M.roughnessMapUv),b.push(M.anisotropyMapUv),b.push(M.clearcoatMapUv),b.push(M.clearcoatNormalMapUv),b.push(M.clearcoatRoughnessMapUv),b.push(M.iridescenceMapUv),b.push(M.iridescenceThicknessMapUv),b.push(M.sheenColorMapUv),b.push(M.sheenRoughnessMapUv),b.push(M.specularMapUv),b.push(M.specularColorMapUv),b.push(M.specularIntensityMapUv),b.push(M.transmissionMapUv),b.push(M.thicknessMapUv),b.push(M.combine),b.push(M.fogExp2),b.push(M.sizeAttenuation),b.push(M.morphTargetsCount),b.push(M.morphAttributeCount),b.push(M.numDirLights),b.push(M.numPointLights),b.push(M.numSpotLights),b.push(M.numSpotLightMaps),b.push(M.numHemiLights),b.push(M.numRectAreaLights),b.push(M.numDirLightShadows),b.push(M.numPointLightShadows),b.push(M.numSpotLightShadows),b.push(M.numSpotLightShadowsWithMaps),b.push(M.numLightProbes),b.push(M.shadowMapType),b.push(M.toneMapping),b.push(M.numClippingPlanes),b.push(M.numClipIntersection),b.push(M.depthPacking)}function y(b,M){a.disableAll(),M.supportsVertexTextures&&a.enable(0),M.instancing&&a.enable(1),M.instancingColor&&a.enable(2),M.instancingMorph&&a.enable(3),M.matcap&&a.enable(4),M.envMap&&a.enable(5),M.normalMapObjectSpace&&a.enable(6),M.normalMapTangentSpace&&a.enable(7),M.clearcoat&&a.enable(8),M.iridescence&&a.enable(9),M.alphaTest&&a.enable(10),M.vertexColors&&a.enable(11),M.vertexAlphas&&a.enable(12),M.vertexUv1s&&a.enable(13),M.vertexUv2s&&a.enable(14),M.vertexUv3s&&a.enable(15),M.vertexTangents&&a.enable(16),M.anisotropy&&a.enable(17),M.alphaHash&&a.enable(18),M.batching&&a.enable(19),M.dispersion&&a.enable(20),M.batchingColor&&a.enable(21),b.push(a.mask),a.disableAll(),M.fog&&a.enable(0),M.useFog&&a.enable(1),M.flatShading&&a.enable(2),M.logarithmicDepthBuffer&&a.enable(3),M.reverseDepthBuffer&&a.enable(4),M.skinning&&a.enable(5),M.morphTargets&&a.enable(6),M.morphNormals&&a.enable(7),M.morphColors&&a.enable(8),M.premultipliedAlpha&&a.enable(9),M.shadowMapEnabled&&a.enable(10),M.doubleSided&&a.enable(11),M.flipSided&&a.enable(12),M.useDepthPacking&&a.enable(13),M.dithering&&a.enable(14),M.transmission&&a.enable(15),M.sheen&&a.enable(16),M.opaque&&a.enable(17),M.pointsUvs&&a.enable(18),M.decodeVideoTexture&&a.enable(19),M.decodeVideoTextureEmissive&&a.enable(20),M.alphaToCoverage&&a.enable(21),b.push(a.mask)}function v(b){const M=p[b.type];let D;if(M){const G=Ln[M];D=Mf.clone(G.uniforms)}else D=b.uniforms;return D}function L(b,M){let D;for(let G=0,R=h.length;G<R;G++){const N=h[G];if(N.cacheKey===M){D=N,++D.usedTimes;break}}return D===void 0&&(D=new zg(s,M,b,o),h.push(D)),D}function E(b){if(--b.usedTimes===0){const M=h.indexOf(b);h[M]=h[h.length-1],h.pop(),b.destroy()}}function T(b){l.remove(b)}function P(){l.dispose()}return{getParameters:g,getProgramCacheKey:m,getUniforms:v,acquireProgram:L,releaseProgram:E,releaseShaderCache:T,programs:h,dispose:P}}function Og(){let s=new WeakMap;function t(r){return s.has(r)}function e(r){let a=s.get(r);return a===void 0&&(a={},s.set(r,a)),a}function n(r){s.delete(r)}function i(r,a,l){s.get(r)[a]=l}function o(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:o}}function kg(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.z!==t.z?s.z-t.z:s.id-t.id}function sh(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function oh(){const s=[];let t=0;const e=[],n=[],i=[];function o(){t=0,e.length=0,n.length=0,i.length=0}function r(d,u,f,p,_,g){let m=s[t];return m===void 0?(m={id:d.id,object:d,geometry:u,material:f,groupOrder:p,renderOrder:d.renderOrder,z:_,group:g},s[t]=m):(m.id=d.id,m.object=d,m.geometry=u,m.material=f,m.groupOrder=p,m.renderOrder=d.renderOrder,m.z=_,m.group=g),t++,m}function a(d,u,f,p,_,g){const m=r(d,u,f,p,_,g);f.transmission>0?n.push(m):f.transparent===!0?i.push(m):e.push(m)}function l(d,u,f,p,_,g){const m=r(d,u,f,p,_,g);f.transmission>0?n.unshift(m):f.transparent===!0?i.unshift(m):e.unshift(m)}function c(d,u){e.length>1&&e.sort(d||kg),n.length>1&&n.sort(u||sh),i.length>1&&i.sort(u||sh)}function h(){for(let d=t,u=s.length;d<u;d++){const f=s[d];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:i,init:o,push:a,unshift:l,finish:h,sort:c}}function Hg(){let s=new WeakMap;function t(n,i){const o=s.get(n);let r;return o===void 0?(r=new oh,s.set(n,[r])):i>=o.length?(r=new oh,o.push(r)):r=o[i],r}function e(){s=new WeakMap}return{get:t,dispose:e}}function Vg(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new A,color:new St};break;case"SpotLight":e={position:new A,direction:new A,color:new St,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new A,color:new St,distance:0,decay:0};break;case"HemisphereLight":e={direction:new A,skyColor:new St,groundColor:new St};break;case"RectAreaLight":e={color:new St,position:new A,halfWidth:new A,halfHeight:new A};break}return s[t.id]=e,e}}}function Gg(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ut};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ut};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ut,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}let Wg=0;function Xg(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function Yg(s){const t=new Vg,e=Gg(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new A);const i=new A,o=new se,r=new se;function a(c){let h=0,d=0,u=0;for(let b=0;b<9;b++)n.probe[b].set(0,0,0);let f=0,p=0,_=0,g=0,m=0,x=0,y=0,v=0,L=0,E=0,T=0;c.sort(Xg);for(let b=0,M=c.length;b<M;b++){const D=c[b],G=D.color,R=D.intensity,N=D.distance,I=D.shadow&&D.shadow.map?D.shadow.map.texture:null;if(D.isAmbientLight)h+=G.r*R,d+=G.g*R,u+=G.b*R;else if(D.isLightProbe){for(let k=0;k<9;k++)n.probe[k].addScaledVector(D.sh.coefficients[k],R);T++}else if(D.isDirectionalLight){const k=t.get(D);if(k.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){const B=D.shadow,W=e.get(D);W.shadowIntensity=B.intensity,W.shadowBias=B.bias,W.shadowNormalBias=B.normalBias,W.shadowRadius=B.radius,W.shadowMapSize=B.mapSize,n.directionalShadow[f]=W,n.directionalShadowMap[f]=I,n.directionalShadowMatrix[f]=D.shadow.matrix,x++}n.directional[f]=k,f++}else if(D.isSpotLight){const k=t.get(D);k.position.setFromMatrixPosition(D.matrixWorld),k.color.copy(G).multiplyScalar(R),k.distance=N,k.coneCos=Math.cos(D.angle),k.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),k.decay=D.decay,n.spot[_]=k;const B=D.shadow;if(D.map&&(n.spotLightMap[L]=D.map,L++,B.updateMatrices(D),D.castShadow&&E++),n.spotLightMatrix[_]=B.matrix,D.castShadow){const W=e.get(D);W.shadowIntensity=B.intensity,W.shadowBias=B.bias,W.shadowNormalBias=B.normalBias,W.shadowRadius=B.radius,W.shadowMapSize=B.mapSize,n.spotShadow[_]=W,n.spotShadowMap[_]=I,v++}_++}else if(D.isRectAreaLight){const k=t.get(D);k.color.copy(G).multiplyScalar(R),k.halfWidth.set(D.width*.5,0,0),k.halfHeight.set(0,D.height*.5,0),n.rectArea[g]=k,g++}else if(D.isPointLight){const k=t.get(D);if(k.color.copy(D.color).multiplyScalar(D.intensity),k.distance=D.distance,k.decay=D.decay,D.castShadow){const B=D.shadow,W=e.get(D);W.shadowIntensity=B.intensity,W.shadowBias=B.bias,W.shadowNormalBias=B.normalBias,W.shadowRadius=B.radius,W.shadowMapSize=B.mapSize,W.shadowCameraNear=B.camera.near,W.shadowCameraFar=B.camera.far,n.pointShadow[p]=W,n.pointShadowMap[p]=I,n.pointShadowMatrix[p]=D.shadow.matrix,y++}n.point[p]=k,p++}else if(D.isHemisphereLight){const k=t.get(D);k.skyColor.copy(D.color).multiplyScalar(R),k.groundColor.copy(D.groundColor).multiplyScalar(R),n.hemi[m]=k,m++}}g>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=at.LTC_FLOAT_1,n.rectAreaLTC2=at.LTC_FLOAT_2):(n.rectAreaLTC1=at.LTC_HALF_1,n.rectAreaLTC2=at.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=u;const P=n.hash;(P.directionalLength!==f||P.pointLength!==p||P.spotLength!==_||P.rectAreaLength!==g||P.hemiLength!==m||P.numDirectionalShadows!==x||P.numPointShadows!==y||P.numSpotShadows!==v||P.numSpotMaps!==L||P.numLightProbes!==T)&&(n.directional.length=f,n.spot.length=_,n.rectArea.length=g,n.point.length=p,n.hemi.length=m,n.directionalShadow.length=x,n.directionalShadowMap.length=x,n.pointShadow.length=y,n.pointShadowMap.length=y,n.spotShadow.length=v,n.spotShadowMap.length=v,n.directionalShadowMatrix.length=x,n.pointShadowMatrix.length=y,n.spotLightMatrix.length=v+L-E,n.spotLightMap.length=L,n.numSpotLightShadowsWithMaps=E,n.numLightProbes=T,P.directionalLength=f,P.pointLength=p,P.spotLength=_,P.rectAreaLength=g,P.hemiLength=m,P.numDirectionalShadows=x,P.numPointShadows=y,P.numSpotShadows=v,P.numSpotMaps=L,P.numLightProbes=T,n.version=Wg++)}function l(c,h){let d=0,u=0,f=0,p=0,_=0;const g=h.matrixWorldInverse;for(let m=0,x=c.length;m<x;m++){const y=c[m];if(y.isDirectionalLight){const v=n.directional[d];v.direction.setFromMatrixPosition(y.matrixWorld),i.setFromMatrixPosition(y.target.matrixWorld),v.direction.sub(i),v.direction.transformDirection(g),d++}else if(y.isSpotLight){const v=n.spot[f];v.position.setFromMatrixPosition(y.matrixWorld),v.position.applyMatrix4(g),v.direction.setFromMatrixPosition(y.matrixWorld),i.setFromMatrixPosition(y.target.matrixWorld),v.direction.sub(i),v.direction.transformDirection(g),f++}else if(y.isRectAreaLight){const v=n.rectArea[p];v.position.setFromMatrixPosition(y.matrixWorld),v.position.applyMatrix4(g),r.identity(),o.copy(y.matrixWorld),o.premultiply(g),r.extractRotation(o),v.halfWidth.set(y.width*.5,0,0),v.halfHeight.set(0,y.height*.5,0),v.halfWidth.applyMatrix4(r),v.halfHeight.applyMatrix4(r),p++}else if(y.isPointLight){const v=n.point[u];v.position.setFromMatrixPosition(y.matrixWorld),v.position.applyMatrix4(g),u++}else if(y.isHemisphereLight){const v=n.hemi[_];v.direction.setFromMatrixPosition(y.matrixWorld),v.direction.transformDirection(g),_++}}}return{setup:a,setupView:l,state:n}}function rh(s){const t=new Yg(s),e=[],n=[];function i(h){c.camera=h,e.length=0,n.length=0}function o(h){e.push(h)}function r(h){n.push(h)}function a(){t.setup(e)}function l(h){t.setupView(e,h)}const c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:i,state:c,setupLights:a,setupLightsView:l,pushLight:o,pushShadow:r}}function qg(s){let t=new WeakMap;function e(i,o=0){const r=t.get(i);let a;return r===void 0?(a=new rh(s),t.set(i,[a])):o>=r.length?(a=new rh(s),r.push(a)):a=r[o],a}function n(){t=new WeakMap}return{get:e,dispose:n}}class Zg extends Ds{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=Vu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class $g extends Ds{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const Kg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Jg=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function jg(s,t,e){let n=new Dl;const i=new ut,o=new ut,r=new ye,a=new Zg({depthPacking:Gu}),l=new $g,c={},h=e.maxTextureSize,d={[xi]:Ke,[Ke]:xi,[De]:De},u=new vi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ut},radius:{value:4}},vertexShader:Kg,fragmentShader:Jg}),f=u.clone();f.defines.HORIZONTAL_PASS=1;const p=new we;p.setAttribute("position",new Je(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new bt(p,u),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Qh;let m=this.type;this.render=function(E,T,P){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||E.length===0)return;const b=s.getRenderTarget(),M=s.getActiveCubeFace(),D=s.getActiveMipmapLevel(),G=s.state;G.setBlending(fi),G.buffers.color.setClear(1,1,1,1),G.buffers.depth.setTest(!0),G.setScissorTest(!1);const R=m!==Xn&&this.type===Xn,N=m===Xn&&this.type!==Xn;for(let I=0,k=E.length;I<k;I++){const B=E[I],W=B.shadow;if(W===void 0){console.warn("THREE.WebGLShadowMap:",B,"has no shadow.");continue}if(W.autoUpdate===!1&&W.needsUpdate===!1)continue;i.copy(W.mapSize);const K=W.getFrameExtents();if(i.multiply(K),o.copy(W.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(o.x=Math.floor(h/K.x),i.x=o.x*K.x,W.mapSize.x=o.x),i.y>h&&(o.y=Math.floor(h/K.y),i.y=o.y*K.y,W.mapSize.y=o.y)),W.map===null||R===!0||N===!0){const it=this.type!==Xn?{minFilter:an,magFilter:an}:{};W.map!==null&&W.map.dispose(),W.map=new ki(i.x,i.y,it),W.map.texture.name=B.name+".shadowMap",W.camera.updateProjectionMatrix()}s.setRenderTarget(W.map),s.clear();const et=W.getViewportCount();for(let it=0;it<et;it++){const ht=W.getViewport(it);r.set(o.x*ht.x,o.y*ht.y,o.x*ht.z,o.y*ht.w),G.viewport(r),W.updateMatrices(B,it),n=W.getFrustum(),v(T,P,W.camera,B,this.type)}W.isPointLightShadow!==!0&&this.type===Xn&&x(W,P),W.needsUpdate=!1}m=this.type,g.needsUpdate=!1,s.setRenderTarget(b,M,D)};function x(E,T){const P=t.update(_);u.defines.VSM_SAMPLES!==E.blurSamples&&(u.defines.VSM_SAMPLES=E.blurSamples,f.defines.VSM_SAMPLES=E.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),E.mapPass===null&&(E.mapPass=new ki(i.x,i.y)),u.uniforms.shadow_pass.value=E.map.texture,u.uniforms.resolution.value=E.mapSize,u.uniforms.radius.value=E.radius,s.setRenderTarget(E.mapPass),s.clear(),s.renderBufferDirect(T,null,P,u,_,null),f.uniforms.shadow_pass.value=E.mapPass.texture,f.uniforms.resolution.value=E.mapSize,f.uniforms.radius.value=E.radius,s.setRenderTarget(E.map),s.clear(),s.renderBufferDirect(T,null,P,f,_,null)}function y(E,T,P,b){let M=null;const D=P.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(D!==void 0)M=D;else if(M=P.isPointLight===!0?l:a,s.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0){const G=M.uuid,R=T.uuid;let N=c[G];N===void 0&&(N={},c[G]=N);let I=N[R];I===void 0&&(I=M.clone(),N[R]=I,T.addEventListener("dispose",L)),M=I}if(M.visible=T.visible,M.wireframe=T.wireframe,b===Xn?M.side=T.shadowSide!==null?T.shadowSide:T.side:M.side=T.shadowSide!==null?T.shadowSide:d[T.side],M.alphaMap=T.alphaMap,M.alphaTest=T.alphaTest,M.map=T.map,M.clipShadows=T.clipShadows,M.clippingPlanes=T.clippingPlanes,M.clipIntersection=T.clipIntersection,M.displacementMap=T.displacementMap,M.displacementScale=T.displacementScale,M.displacementBias=T.displacementBias,M.wireframeLinewidth=T.wireframeLinewidth,M.linewidth=T.linewidth,P.isPointLight===!0&&M.isMeshDistanceMaterial===!0){const G=s.properties.get(M);G.light=P}return M}function v(E,T,P,b,M){if(E.visible===!1)return;if(E.layers.test(T.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&M===Xn)&&(!E.frustumCulled||n.intersectsObject(E))){E.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse,E.matrixWorld);const R=t.update(E),N=E.material;if(Array.isArray(N)){const I=R.groups;for(let k=0,B=I.length;k<B;k++){const W=I[k],K=N[W.materialIndex];if(K&&K.visible){const et=y(E,K,b,M);E.onBeforeShadow(s,E,T,P,R,et,W),s.renderBufferDirect(P,null,R,et,E,W),E.onAfterShadow(s,E,T,P,R,et,W)}}}else if(N.visible){const I=y(E,N,b,M);E.onBeforeShadow(s,E,T,P,R,I,null),s.renderBufferDirect(P,null,R,I,E,null),E.onAfterShadow(s,E,T,P,R,I,null)}}const G=E.children;for(let R=0,N=G.length;R<N;R++)v(G[R],T,P,b,M)}function L(E){E.target.removeEventListener("dispose",L);for(const P in c){const b=c[P],M=E.target.uuid;M in b&&(b[M].dispose(),delete b[M])}}}const Qg={[ba]:Sa,[wa]:Aa,[Ea]:Ca,[Ss]:Ta,[Sa]:ba,[Aa]:wa,[Ca]:Ea,[Ta]:Ss};function t_(s,t){function e(){let F=!1;const ct=new ye;let $=null;const Q=new ye(0,0,0,0);return{setMask:function(mt){$!==mt&&!F&&(s.colorMask(mt,mt,mt,mt),$=mt)},setLocked:function(mt){F=mt},setClear:function(mt,ft,Vt,ve,Ue){Ue===!0&&(mt*=ve,ft*=ve,Vt*=ve),ct.set(mt,ft,Vt,ve),Q.equals(ct)===!1&&(s.clearColor(mt,ft,Vt,ve),Q.copy(ct))},reset:function(){F=!1,$=null,Q.set(-1,0,0,0)}}}function n(){let F=!1,ct=!1,$=null,Q=null,mt=null;return{setReversed:function(ft){if(ct!==ft){const Vt=t.get("EXT_clip_control");ct?Vt.clipControlEXT(Vt.LOWER_LEFT_EXT,Vt.ZERO_TO_ONE_EXT):Vt.clipControlEXT(Vt.LOWER_LEFT_EXT,Vt.NEGATIVE_ONE_TO_ONE_EXT);const ve=mt;mt=null,this.setClear(ve)}ct=ft},getReversed:function(){return ct},setTest:function(ft){ft?rt(s.DEPTH_TEST):At(s.DEPTH_TEST)},setMask:function(ft){$!==ft&&!F&&(s.depthMask(ft),$=ft)},setFunc:function(ft){if(ct&&(ft=Qg[ft]),Q!==ft){switch(ft){case ba:s.depthFunc(s.NEVER);break;case Sa:s.depthFunc(s.ALWAYS);break;case wa:s.depthFunc(s.LESS);break;case Ss:s.depthFunc(s.LEQUAL);break;case Ea:s.depthFunc(s.EQUAL);break;case Ta:s.depthFunc(s.GEQUAL);break;case Aa:s.depthFunc(s.GREATER);break;case Ca:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}Q=ft}},setLocked:function(ft){F=ft},setClear:function(ft){mt!==ft&&(ct&&(ft=1-ft),s.clearDepth(ft),mt=ft)},reset:function(){F=!1,$=null,Q=null,mt=null,ct=!1}}}function i(){let F=!1,ct=null,$=null,Q=null,mt=null,ft=null,Vt=null,ve=null,Ue=null;return{setTest:function(ae){F||(ae?rt(s.STENCIL_TEST):At(s.STENCIL_TEST))},setMask:function(ae){ct!==ae&&!F&&(s.stencilMask(ae),ct=ae)},setFunc:function(ae,yn,Fn){($!==ae||Q!==yn||mt!==Fn)&&(s.stencilFunc(ae,yn,Fn),$=ae,Q=yn,mt=Fn)},setOp:function(ae,yn,Fn){(ft!==ae||Vt!==yn||ve!==Fn)&&(s.stencilOp(ae,yn,Fn),ft=ae,Vt=yn,ve=Fn)},setLocked:function(ae){F=ae},setClear:function(ae){Ue!==ae&&(s.clearStencil(ae),Ue=ae)},reset:function(){F=!1,ct=null,$=null,Q=null,mt=null,ft=null,Vt=null,ve=null,Ue=null}}}const o=new e,r=new n,a=new i,l=new WeakMap,c=new WeakMap;let h={},d={},u=new WeakMap,f=[],p=null,_=!1,g=null,m=null,x=null,y=null,v=null,L=null,E=null,T=new St(0,0,0),P=0,b=!1,M=null,D=null,G=null,R=null,N=null;const I=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let k=!1,B=0;const W=s.getParameter(s.VERSION);W.indexOf("WebGL")!==-1?(B=parseFloat(/^WebGL (\d)/.exec(W)[1]),k=B>=1):W.indexOf("OpenGL ES")!==-1&&(B=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),k=B>=2);let K=null,et={};const it=s.getParameter(s.SCISSOR_BOX),ht=s.getParameter(s.VIEWPORT),Pt=new ye().fromArray(it),Z=new ye().fromArray(ht);function tt(F,ct,$,Q){const mt=new Uint8Array(4),ft=s.createTexture();s.bindTexture(F,ft),s.texParameteri(F,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(F,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Vt=0;Vt<$;Vt++)F===s.TEXTURE_3D||F===s.TEXTURE_2D_ARRAY?s.texImage3D(ct,0,s.RGBA,1,1,Q,0,s.RGBA,s.UNSIGNED_BYTE,mt):s.texImage2D(ct+Vt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,mt);return ft}const gt={};gt[s.TEXTURE_2D]=tt(s.TEXTURE_2D,s.TEXTURE_2D,1),gt[s.TEXTURE_CUBE_MAP]=tt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),gt[s.TEXTURE_2D_ARRAY]=tt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),gt[s.TEXTURE_3D]=tt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),o.setClear(0,0,0,1),r.setClear(1),a.setClear(0),rt(s.DEPTH_TEST),r.setFunc(Ss),Kt(!1),Jt(uc),rt(s.CULL_FACE),O(fi);function rt(F){h[F]!==!0&&(s.enable(F),h[F]=!0)}function At(F){h[F]!==!1&&(s.disable(F),h[F]=!1)}function Nt(F,ct){return d[F]!==ct?(s.bindFramebuffer(F,ct),d[F]=ct,F===s.DRAW_FRAMEBUFFER&&(d[s.FRAMEBUFFER]=ct),F===s.FRAMEBUFFER&&(d[s.DRAW_FRAMEBUFFER]=ct),!0):!1}function Bt(F,ct){let $=f,Q=!1;if(F){$=u.get(ct),$===void 0&&($=[],u.set(ct,$));const mt=F.textures;if($.length!==mt.length||$[0]!==s.COLOR_ATTACHMENT0){for(let ft=0,Vt=mt.length;ft<Vt;ft++)$[ft]=s.COLOR_ATTACHMENT0+ft;$.length=mt.length,Q=!0}}else $[0]!==s.BACK&&($[0]=s.BACK,Q=!0);Q&&s.drawBuffers($)}function pe(F){return p!==F?(s.useProgram(F),p=F,!0):!1}const Zt={[Pi]:s.FUNC_ADD,[gu]:s.FUNC_SUBTRACT,[_u]:s.FUNC_REVERSE_SUBTRACT};Zt[xu]=s.MIN,Zt[vu]=s.MAX;const he={[yu]:s.ZERO,[Mu]:s.ONE,[bu]:s.SRC_COLOR,[ya]:s.SRC_ALPHA,[Cu]:s.SRC_ALPHA_SATURATE,[Tu]:s.DST_COLOR,[wu]:s.DST_ALPHA,[Su]:s.ONE_MINUS_SRC_COLOR,[Ma]:s.ONE_MINUS_SRC_ALPHA,[Au]:s.ONE_MINUS_DST_COLOR,[Eu]:s.ONE_MINUS_DST_ALPHA,[Ru]:s.CONSTANT_COLOR,[Pu]:s.ONE_MINUS_CONSTANT_COLOR,[Du]:s.CONSTANT_ALPHA,[Lu]:s.ONE_MINUS_CONSTANT_ALPHA};function O(F,ct,$,Q,mt,ft,Vt,ve,Ue,ae){if(F===fi){_===!0&&(At(s.BLEND),_=!1);return}if(_===!1&&(rt(s.BLEND),_=!0),F!==mu){if(F!==g||ae!==b){if((m!==Pi||v!==Pi)&&(s.blendEquation(s.FUNC_ADD),m=Pi,v=Pi),ae)switch(F){case vs:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case dr:s.blendFunc(s.ONE,s.ONE);break;case fc:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case pc:s.blendFuncSeparate(s.ZERO,s.SRC_COLOR,s.ZERO,s.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}else switch(F){case vs:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case dr:s.blendFunc(s.SRC_ALPHA,s.ONE);break;case fc:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case pc:s.blendFunc(s.ZERO,s.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}x=null,y=null,L=null,E=null,T.set(0,0,0),P=0,g=F,b=ae}return}mt=mt||ct,ft=ft||$,Vt=Vt||Q,(ct!==m||mt!==v)&&(s.blendEquationSeparate(Zt[ct],Zt[mt]),m=ct,v=mt),($!==x||Q!==y||ft!==L||Vt!==E)&&(s.blendFuncSeparate(he[$],he[Q],he[ft],he[Vt]),x=$,y=Q,L=ft,E=Vt),(ve.equals(T)===!1||Ue!==P)&&(s.blendColor(ve.r,ve.g,ve.b,Ue),T.copy(ve),P=Ue),g=F,b=!1}function hn(F,ct){F.side===De?At(s.CULL_FACE):rt(s.CULL_FACE);let $=F.side===Ke;ct&&($=!$),Kt($),F.blending===vs&&F.transparent===!1?O(fi):O(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),r.setFunc(F.depthFunc),r.setTest(F.depthTest),r.setMask(F.depthWrite),o.setMask(F.colorWrite);const Q=F.stencilWrite;a.setTest(Q),Q&&(a.setMask(F.stencilWriteMask),a.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),a.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),me(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?rt(s.SAMPLE_ALPHA_TO_COVERAGE):At(s.SAMPLE_ALPHA_TO_COVERAGE)}function Kt(F){M!==F&&(F?s.frontFace(s.CW):s.frontFace(s.CCW),M=F)}function Jt(F){F!==fu?(rt(s.CULL_FACE),F!==D&&(F===uc?s.cullFace(s.BACK):F===pu?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):At(s.CULL_FACE),D=F}function zt(F){F!==G&&(k&&s.lineWidth(F),G=F)}function me(F,ct,$){F?(rt(s.POLYGON_OFFSET_FILL),(R!==ct||N!==$)&&(s.polygonOffset(ct,$),R=ct,N=$)):At(s.POLYGON_OFFSET_FILL)}function Lt(F){F?rt(s.SCISSOR_TEST):At(s.SCISSOR_TEST)}function C(F){F===void 0&&(F=s.TEXTURE0+I-1),K!==F&&(s.activeTexture(F),K=F)}function S(F,ct,$){$===void 0&&(K===null?$=s.TEXTURE0+I-1:$=K);let Q=et[$];Q===void 0&&(Q={type:void 0,texture:void 0},et[$]=Q),(Q.type!==F||Q.texture!==ct)&&(K!==$&&(s.activeTexture($),K=$),s.bindTexture(F,ct||gt[F]),Q.type=F,Q.texture=ct)}function X(){const F=et[K];F!==void 0&&F.type!==void 0&&(s.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function j(){try{s.compressedTexImage2D.apply(s,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function nt(){try{s.compressedTexImage3D.apply(s,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function J(){try{s.texSubImage2D.apply(s,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Ct(){try{s.texSubImage3D.apply(s,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function dt(){try{s.compressedTexSubImage2D.apply(s,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function _t(){try{s.compressedTexSubImage3D.apply(s,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function ee(){try{s.texStorage2D.apply(s,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function st(){try{s.texStorage3D.apply(s,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function xt(){try{s.texImage2D.apply(s,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Ut(){try{s.texImage3D.apply(s,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Ot(F){Pt.equals(F)===!1&&(s.scissor(F.x,F.y,F.z,F.w),Pt.copy(F))}function vt(F){Z.equals(F)===!1&&(s.viewport(F.x,F.y,F.z,F.w),Z.copy(F))}function jt(F,ct){let $=c.get(ct);$===void 0&&($=new WeakMap,c.set(ct,$));let Q=$.get(F);Q===void 0&&(Q=s.getUniformBlockIndex(ct,F.name),$.set(F,Q))}function Wt(F,ct){const Q=c.get(ct).get(F);l.get(ct)!==Q&&(s.uniformBlockBinding(ct,Q,F.__bindingPointIndex),l.set(ct,Q))}function de(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),r.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),h={},K=null,et={},d={},u=new WeakMap,f=[],p=null,_=!1,g=null,m=null,x=null,y=null,v=null,L=null,E=null,T=new St(0,0,0),P=0,b=!1,M=null,D=null,G=null,R=null,N=null,Pt.set(0,0,s.canvas.width,s.canvas.height),Z.set(0,0,s.canvas.width,s.canvas.height),o.reset(),r.reset(),a.reset()}return{buffers:{color:o,depth:r,stencil:a},enable:rt,disable:At,bindFramebuffer:Nt,drawBuffers:Bt,useProgram:pe,setBlending:O,setMaterial:hn,setFlipSided:Kt,setCullFace:Jt,setLineWidth:zt,setPolygonOffset:me,setScissorTest:Lt,activeTexture:C,bindTexture:S,unbindTexture:X,compressedTexImage2D:j,compressedTexImage3D:nt,texImage2D:xt,texImage3D:Ut,updateUBOMapping:jt,uniformBlockBinding:Wt,texStorage2D:ee,texStorage3D:st,texSubImage2D:J,texSubImage3D:Ct,compressedTexSubImage2D:dt,compressedTexSubImage3D:_t,scissor:Ot,viewport:vt,reset:de}}function ah(s,t,e,n){const i=e_(n);switch(e){case rd:return s*t;case ld:return s*t;case cd:return s*t*2;case Al:return s*t/i.components*i.byteLength;case Cl:return s*t/i.components*i.byteLength;case hd:return s*t*2/i.components*i.byteLength;case Rl:return s*t*2/i.components*i.byteLength;case ad:return s*t*3/i.components*i.byteLength;case Tn:return s*t*4/i.components*i.byteLength;case Pl:return s*t*4/i.components*i.byteLength;case Qo:case tr:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case er:case nr:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case za:case Na:return Math.max(s,16)*Math.max(t,8)/4;case Ia:case Ua:return Math.max(s,8)*Math.max(t,8)/2;case Fa:case Ba:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Oa:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case ka:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Ha:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case Va:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case Ga:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case Wa:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case Xa:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case Ya:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case qa:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case Za:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case $a:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case Ka:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case Ja:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case ja:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case Qa:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case ir:case tl:case el:return Math.ceil(s/4)*Math.ceil(t/4)*16;case dd:case nl:return Math.ceil(s/4)*Math.ceil(t/4)*8;case il:case sl:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function e_(s){switch(s){case Qn:case id:return{byteLength:1,components:1};case lo:case sd:case _o:return{byteLength:2,components:1};case El:case Tl:return{byteLength:2,components:4};case Oi:case wl:case Un:return{byteLength:4,components:1};case od:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}function n_(s,t,e,n,i,o,r){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ut,h=new WeakMap;let d;const u=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(C,S){return f?new OffscreenCanvas(C,S):fr("canvas")}function _(C,S,X){let j=1;const nt=Lt(C);if((nt.width>X||nt.height>X)&&(j=X/Math.max(nt.width,nt.height)),j<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){const J=Math.floor(j*nt.width),Ct=Math.floor(j*nt.height);d===void 0&&(d=p(J,Ct));const dt=S?p(J,Ct):d;return dt.width=J,dt.height=Ct,dt.getContext("2d").drawImage(C,0,0,J,Ct),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+nt.width+"x"+nt.height+") to ("+J+"x"+Ct+")."),dt}else return"data"in C&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+nt.width+"x"+nt.height+")."),C;return C}function g(C){return C.generateMipmaps}function m(C){s.generateMipmap(C)}function x(C){return C.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?s.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function y(C,S,X,j,nt=!1){if(C!==null){if(s[C]!==void 0)return s[C];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let J=S;if(S===s.RED&&(X===s.FLOAT&&(J=s.R32F),X===s.HALF_FLOAT&&(J=s.R16F),X===s.UNSIGNED_BYTE&&(J=s.R8)),S===s.RED_INTEGER&&(X===s.UNSIGNED_BYTE&&(J=s.R8UI),X===s.UNSIGNED_SHORT&&(J=s.R16UI),X===s.UNSIGNED_INT&&(J=s.R32UI),X===s.BYTE&&(J=s.R8I),X===s.SHORT&&(J=s.R16I),X===s.INT&&(J=s.R32I)),S===s.RG&&(X===s.FLOAT&&(J=s.RG32F),X===s.HALF_FLOAT&&(J=s.RG16F),X===s.UNSIGNED_BYTE&&(J=s.RG8)),S===s.RG_INTEGER&&(X===s.UNSIGNED_BYTE&&(J=s.RG8UI),X===s.UNSIGNED_SHORT&&(J=s.RG16UI),X===s.UNSIGNED_INT&&(J=s.RG32UI),X===s.BYTE&&(J=s.RG8I),X===s.SHORT&&(J=s.RG16I),X===s.INT&&(J=s.RG32I)),S===s.RGB_INTEGER&&(X===s.UNSIGNED_BYTE&&(J=s.RGB8UI),X===s.UNSIGNED_SHORT&&(J=s.RGB16UI),X===s.UNSIGNED_INT&&(J=s.RGB32UI),X===s.BYTE&&(J=s.RGB8I),X===s.SHORT&&(J=s.RGB16I),X===s.INT&&(J=s.RGB32I)),S===s.RGBA_INTEGER&&(X===s.UNSIGNED_BYTE&&(J=s.RGBA8UI),X===s.UNSIGNED_SHORT&&(J=s.RGBA16UI),X===s.UNSIGNED_INT&&(J=s.RGBA32UI),X===s.BYTE&&(J=s.RGBA8I),X===s.SHORT&&(J=s.RGBA16I),X===s.INT&&(J=s.RGBA32I)),S===s.RGB&&X===s.UNSIGNED_INT_5_9_9_9_REV&&(J=s.RGB9_E5),S===s.RGBA){const Ct=nt?Sr:ne.getTransfer(j);X===s.FLOAT&&(J=s.RGBA32F),X===s.HALF_FLOAT&&(J=s.RGBA16F),X===s.UNSIGNED_BYTE&&(J=Ct===le?s.SRGB8_ALPHA8:s.RGBA8),X===s.UNSIGNED_SHORT_4_4_4_4&&(J=s.RGBA4),X===s.UNSIGNED_SHORT_5_5_5_1&&(J=s.RGB5_A1)}return(J===s.R16F||J===s.R32F||J===s.RG16F||J===s.RG32F||J===s.RGBA16F||J===s.RGBA32F)&&t.get("EXT_color_buffer_float"),J}function v(C,S){let X;return C?S===null||S===Oi||S===Ts?X=s.DEPTH24_STENCIL8:S===Un?X=s.DEPTH32F_STENCIL8:S===lo&&(X=s.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===Oi||S===Ts?X=s.DEPTH_COMPONENT24:S===Un?X=s.DEPTH_COMPONENT32F:S===lo&&(X=s.DEPTH_COMPONENT16),X}function L(C,S){return g(C)===!0||C.isFramebufferTexture&&C.minFilter!==an&&C.minFilter!==zn?Math.log2(Math.max(S.width,S.height))+1:C.mipmaps!==void 0&&C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?S.mipmaps.length:1}function E(C){const S=C.target;S.removeEventListener("dispose",E),P(S),S.isVideoTexture&&h.delete(S)}function T(C){const S=C.target;S.removeEventListener("dispose",T),M(S)}function P(C){const S=n.get(C);if(S.__webglInit===void 0)return;const X=C.source,j=u.get(X);if(j){const nt=j[S.__cacheKey];nt.usedTimes--,nt.usedTimes===0&&b(C),Object.keys(j).length===0&&u.delete(X)}n.remove(C)}function b(C){const S=n.get(C);s.deleteTexture(S.__webglTexture);const X=C.source,j=u.get(X);delete j[S.__cacheKey],r.memory.textures--}function M(C){const S=n.get(C);if(C.depthTexture&&(C.depthTexture.dispose(),n.remove(C.depthTexture)),C.isWebGLCubeRenderTarget)for(let j=0;j<6;j++){if(Array.isArray(S.__webglFramebuffer[j]))for(let nt=0;nt<S.__webglFramebuffer[j].length;nt++)s.deleteFramebuffer(S.__webglFramebuffer[j][nt]);else s.deleteFramebuffer(S.__webglFramebuffer[j]);S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer[j])}else{if(Array.isArray(S.__webglFramebuffer))for(let j=0;j<S.__webglFramebuffer.length;j++)s.deleteFramebuffer(S.__webglFramebuffer[j]);else s.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&s.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let j=0;j<S.__webglColorRenderbuffer.length;j++)S.__webglColorRenderbuffer[j]&&s.deleteRenderbuffer(S.__webglColorRenderbuffer[j]);S.__webglDepthRenderbuffer&&s.deleteRenderbuffer(S.__webglDepthRenderbuffer)}const X=C.textures;for(let j=0,nt=X.length;j<nt;j++){const J=n.get(X[j]);J.__webglTexture&&(s.deleteTexture(J.__webglTexture),r.memory.textures--),n.remove(X[j])}n.remove(C)}let D=0;function G(){D=0}function R(){const C=D;return C>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+C+" texture units while this GPU supports only "+i.maxTextures),D+=1,C}function N(C){const S=[];return S.push(C.wrapS),S.push(C.wrapT),S.push(C.wrapR||0),S.push(C.magFilter),S.push(C.minFilter),S.push(C.anisotropy),S.push(C.internalFormat),S.push(C.format),S.push(C.type),S.push(C.generateMipmaps),S.push(C.premultiplyAlpha),S.push(C.flipY),S.push(C.unpackAlignment),S.push(C.colorSpace),S.join()}function I(C,S){const X=n.get(C);if(C.isVideoTexture&&zt(C),C.isRenderTargetTexture===!1&&C.version>0&&X.__version!==C.version){const j=C.image;if(j===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(j.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Z(X,C,S);return}}e.bindTexture(s.TEXTURE_2D,X.__webglTexture,s.TEXTURE0+S)}function k(C,S){const X=n.get(C);if(C.version>0&&X.__version!==C.version){Z(X,C,S);return}e.bindTexture(s.TEXTURE_2D_ARRAY,X.__webglTexture,s.TEXTURE0+S)}function B(C,S){const X=n.get(C);if(C.version>0&&X.__version!==C.version){Z(X,C,S);return}e.bindTexture(s.TEXTURE_3D,X.__webglTexture,s.TEXTURE0+S)}function W(C,S){const X=n.get(C);if(C.version>0&&X.__version!==C.version){tt(X,C,S);return}e.bindTexture(s.TEXTURE_CUBE_MAP,X.__webglTexture,s.TEXTURE0+S)}const K={[Da]:s.REPEAT,[Ii]:s.CLAMP_TO_EDGE,[La]:s.MIRRORED_REPEAT},et={[an]:s.NEAREST,[Hu]:s.NEAREST_MIPMAP_NEAREST,[bo]:s.NEAREST_MIPMAP_LINEAR,[zn]:s.LINEAR,[Pr]:s.LINEAR_MIPMAP_NEAREST,[zi]:s.LINEAR_MIPMAP_LINEAR},it={[Xu]:s.NEVER,[Ju]:s.ALWAYS,[Yu]:s.LESS,[fd]:s.LEQUAL,[qu]:s.EQUAL,[Ku]:s.GEQUAL,[Zu]:s.GREATER,[$u]:s.NOTEQUAL};function ht(C,S){if(S.type===Un&&t.has("OES_texture_float_linear")===!1&&(S.magFilter===zn||S.magFilter===Pr||S.magFilter===bo||S.magFilter===zi||S.minFilter===zn||S.minFilter===Pr||S.minFilter===bo||S.minFilter===zi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(C,s.TEXTURE_WRAP_S,K[S.wrapS]),s.texParameteri(C,s.TEXTURE_WRAP_T,K[S.wrapT]),(C===s.TEXTURE_3D||C===s.TEXTURE_2D_ARRAY)&&s.texParameteri(C,s.TEXTURE_WRAP_R,K[S.wrapR]),s.texParameteri(C,s.TEXTURE_MAG_FILTER,et[S.magFilter]),s.texParameteri(C,s.TEXTURE_MIN_FILTER,et[S.minFilter]),S.compareFunction&&(s.texParameteri(C,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(C,s.TEXTURE_COMPARE_FUNC,it[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===an||S.minFilter!==bo&&S.minFilter!==zi||S.type===Un&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||n.get(S).__currentAnisotropy){const X=t.get("EXT_texture_filter_anisotropic");s.texParameterf(C,X.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,i.getMaxAnisotropy())),n.get(S).__currentAnisotropy=S.anisotropy}}}function Pt(C,S){let X=!1;C.__webglInit===void 0&&(C.__webglInit=!0,S.addEventListener("dispose",E));const j=S.source;let nt=u.get(j);nt===void 0&&(nt={},u.set(j,nt));const J=N(S);if(J!==C.__cacheKey){nt[J]===void 0&&(nt[J]={texture:s.createTexture(),usedTimes:0},r.memory.textures++,X=!0),nt[J].usedTimes++;const Ct=nt[C.__cacheKey];Ct!==void 0&&(nt[C.__cacheKey].usedTimes--,Ct.usedTimes===0&&b(S)),C.__cacheKey=J,C.__webglTexture=nt[J].texture}return X}function Z(C,S,X){let j=s.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(j=s.TEXTURE_2D_ARRAY),S.isData3DTexture&&(j=s.TEXTURE_3D);const nt=Pt(C,S),J=S.source;e.bindTexture(j,C.__webglTexture,s.TEXTURE0+X);const Ct=n.get(J);if(J.version!==Ct.__version||nt===!0){e.activeTexture(s.TEXTURE0+X);const dt=ne.getPrimaries(ne.workingColorSpace),_t=S.colorSpace===hi?null:ne.getPrimaries(S.colorSpace),ee=S.colorSpace===hi||dt===_t?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,ee);let st=_(S.image,!1,i.maxTextureSize);st=me(S,st);const xt=o.convert(S.format,S.colorSpace),Ut=o.convert(S.type);let Ot=y(S.internalFormat,xt,Ut,S.colorSpace,S.isVideoTexture);ht(j,S);let vt;const jt=S.mipmaps,Wt=S.isVideoTexture!==!0,de=Ct.__version===void 0||nt===!0,F=J.dataReady,ct=L(S,st);if(S.isDepthTexture)Ot=v(S.format===As,S.type),de&&(Wt?e.texStorage2D(s.TEXTURE_2D,1,Ot,st.width,st.height):e.texImage2D(s.TEXTURE_2D,0,Ot,st.width,st.height,0,xt,Ut,null));else if(S.isDataTexture)if(jt.length>0){Wt&&de&&e.texStorage2D(s.TEXTURE_2D,ct,Ot,jt[0].width,jt[0].height);for(let $=0,Q=jt.length;$<Q;$++)vt=jt[$],Wt?F&&e.texSubImage2D(s.TEXTURE_2D,$,0,0,vt.width,vt.height,xt,Ut,vt.data):e.texImage2D(s.TEXTURE_2D,$,Ot,vt.width,vt.height,0,xt,Ut,vt.data);S.generateMipmaps=!1}else Wt?(de&&e.texStorage2D(s.TEXTURE_2D,ct,Ot,st.width,st.height),F&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,st.width,st.height,xt,Ut,st.data)):e.texImage2D(s.TEXTURE_2D,0,Ot,st.width,st.height,0,xt,Ut,st.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){Wt&&de&&e.texStorage3D(s.TEXTURE_2D_ARRAY,ct,Ot,jt[0].width,jt[0].height,st.depth);for(let $=0,Q=jt.length;$<Q;$++)if(vt=jt[$],S.format!==Tn)if(xt!==null)if(Wt){if(F)if(S.layerUpdates.size>0){const mt=ah(vt.width,vt.height,S.format,S.type);for(const ft of S.layerUpdates){const Vt=vt.data.subarray(ft*mt/vt.data.BYTES_PER_ELEMENT,(ft+1)*mt/vt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,$,0,0,ft,vt.width,vt.height,1,xt,Vt)}S.clearLayerUpdates()}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,$,0,0,0,vt.width,vt.height,st.depth,xt,vt.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,$,Ot,vt.width,vt.height,st.depth,0,vt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Wt?F&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,$,0,0,0,vt.width,vt.height,st.depth,xt,Ut,vt.data):e.texImage3D(s.TEXTURE_2D_ARRAY,$,Ot,vt.width,vt.height,st.depth,0,xt,Ut,vt.data)}else{Wt&&de&&e.texStorage2D(s.TEXTURE_2D,ct,Ot,jt[0].width,jt[0].height);for(let $=0,Q=jt.length;$<Q;$++)vt=jt[$],S.format!==Tn?xt!==null?Wt?F&&e.compressedTexSubImage2D(s.TEXTURE_2D,$,0,0,vt.width,vt.height,xt,vt.data):e.compressedTexImage2D(s.TEXTURE_2D,$,Ot,vt.width,vt.height,0,vt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Wt?F&&e.texSubImage2D(s.TEXTURE_2D,$,0,0,vt.width,vt.height,xt,Ut,vt.data):e.texImage2D(s.TEXTURE_2D,$,Ot,vt.width,vt.height,0,xt,Ut,vt.data)}else if(S.isDataArrayTexture)if(Wt){if(de&&e.texStorage3D(s.TEXTURE_2D_ARRAY,ct,Ot,st.width,st.height,st.depth),F)if(S.layerUpdates.size>0){const $=ah(st.width,st.height,S.format,S.type);for(const Q of S.layerUpdates){const mt=st.data.subarray(Q*$/st.data.BYTES_PER_ELEMENT,(Q+1)*$/st.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,Q,st.width,st.height,1,xt,Ut,mt)}S.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,st.width,st.height,st.depth,xt,Ut,st.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,Ot,st.width,st.height,st.depth,0,xt,Ut,st.data);else if(S.isData3DTexture)Wt?(de&&e.texStorage3D(s.TEXTURE_3D,ct,Ot,st.width,st.height,st.depth),F&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,st.width,st.height,st.depth,xt,Ut,st.data)):e.texImage3D(s.TEXTURE_3D,0,Ot,st.width,st.height,st.depth,0,xt,Ut,st.data);else if(S.isFramebufferTexture){if(de)if(Wt)e.texStorage2D(s.TEXTURE_2D,ct,Ot,st.width,st.height);else{let $=st.width,Q=st.height;for(let mt=0;mt<ct;mt++)e.texImage2D(s.TEXTURE_2D,mt,Ot,$,Q,0,xt,Ut,null),$>>=1,Q>>=1}}else if(jt.length>0){if(Wt&&de){const $=Lt(jt[0]);e.texStorage2D(s.TEXTURE_2D,ct,Ot,$.width,$.height)}for(let $=0,Q=jt.length;$<Q;$++)vt=jt[$],Wt?F&&e.texSubImage2D(s.TEXTURE_2D,$,0,0,xt,Ut,vt):e.texImage2D(s.TEXTURE_2D,$,Ot,xt,Ut,vt);S.generateMipmaps=!1}else if(Wt){if(de){const $=Lt(st);e.texStorage2D(s.TEXTURE_2D,ct,Ot,$.width,$.height)}F&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,xt,Ut,st)}else e.texImage2D(s.TEXTURE_2D,0,Ot,xt,Ut,st);g(S)&&m(j),Ct.__version=J.version,S.onUpdate&&S.onUpdate(S)}C.__version=S.version}function tt(C,S,X){if(S.image.length!==6)return;const j=Pt(C,S),nt=S.source;e.bindTexture(s.TEXTURE_CUBE_MAP,C.__webglTexture,s.TEXTURE0+X);const J=n.get(nt);if(nt.version!==J.__version||j===!0){e.activeTexture(s.TEXTURE0+X);const Ct=ne.getPrimaries(ne.workingColorSpace),dt=S.colorSpace===hi?null:ne.getPrimaries(S.colorSpace),_t=S.colorSpace===hi||Ct===dt?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,_t);const ee=S.isCompressedTexture||S.image[0].isCompressedTexture,st=S.image[0]&&S.image[0].isDataTexture,xt=[];for(let Q=0;Q<6;Q++)!ee&&!st?xt[Q]=_(S.image[Q],!0,i.maxCubemapSize):xt[Q]=st?S.image[Q].image:S.image[Q],xt[Q]=me(S,xt[Q]);const Ut=xt[0],Ot=o.convert(S.format,S.colorSpace),vt=o.convert(S.type),jt=y(S.internalFormat,Ot,vt,S.colorSpace),Wt=S.isVideoTexture!==!0,de=J.__version===void 0||j===!0,F=nt.dataReady;let ct=L(S,Ut);ht(s.TEXTURE_CUBE_MAP,S);let $;if(ee){Wt&&de&&e.texStorage2D(s.TEXTURE_CUBE_MAP,ct,jt,Ut.width,Ut.height);for(let Q=0;Q<6;Q++){$=xt[Q].mipmaps;for(let mt=0;mt<$.length;mt++){const ft=$[mt];S.format!==Tn?Ot!==null?Wt?F&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Q,mt,0,0,ft.width,ft.height,Ot,ft.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Q,mt,jt,ft.width,ft.height,0,ft.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Wt?F&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Q,mt,0,0,ft.width,ft.height,Ot,vt,ft.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Q,mt,jt,ft.width,ft.height,0,Ot,vt,ft.data)}}}else{if($=S.mipmaps,Wt&&de){$.length>0&&ct++;const Q=Lt(xt[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,ct,jt,Q.width,Q.height)}for(let Q=0;Q<6;Q++)if(st){Wt?F&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,0,0,xt[Q].width,xt[Q].height,Ot,vt,xt[Q].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,jt,xt[Q].width,xt[Q].height,0,Ot,vt,xt[Q].data);for(let mt=0;mt<$.length;mt++){const Vt=$[mt].image[Q].image;Wt?F&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Q,mt+1,0,0,Vt.width,Vt.height,Ot,vt,Vt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Q,mt+1,jt,Vt.width,Vt.height,0,Ot,vt,Vt.data)}}else{Wt?F&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,0,0,Ot,vt,xt[Q]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,jt,Ot,vt,xt[Q]);for(let mt=0;mt<$.length;mt++){const ft=$[mt];Wt?F&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Q,mt+1,0,0,Ot,vt,ft.image[Q]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Q,mt+1,jt,Ot,vt,ft.image[Q])}}}g(S)&&m(s.TEXTURE_CUBE_MAP),J.__version=nt.version,S.onUpdate&&S.onUpdate(S)}C.__version=S.version}function gt(C,S,X,j,nt,J){const Ct=o.convert(X.format,X.colorSpace),dt=o.convert(X.type),_t=y(X.internalFormat,Ct,dt,X.colorSpace),ee=n.get(S),st=n.get(X);if(st.__renderTarget=S,!ee.__hasExternalTextures){const xt=Math.max(1,S.width>>J),Ut=Math.max(1,S.height>>J);nt===s.TEXTURE_3D||nt===s.TEXTURE_2D_ARRAY?e.texImage3D(nt,J,_t,xt,Ut,S.depth,0,Ct,dt,null):e.texImage2D(nt,J,_t,xt,Ut,0,Ct,dt,null)}e.bindFramebuffer(s.FRAMEBUFFER,C),Jt(S)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,j,nt,st.__webglTexture,0,Kt(S)):(nt===s.TEXTURE_2D||nt>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&nt<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,j,nt,st.__webglTexture,J),e.bindFramebuffer(s.FRAMEBUFFER,null)}function rt(C,S,X){if(s.bindRenderbuffer(s.RENDERBUFFER,C),S.depthBuffer){const j=S.depthTexture,nt=j&&j.isDepthTexture?j.type:null,J=v(S.stencilBuffer,nt),Ct=S.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,dt=Kt(S);Jt(S)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,dt,J,S.width,S.height):X?s.renderbufferStorageMultisample(s.RENDERBUFFER,dt,J,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,J,S.width,S.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,Ct,s.RENDERBUFFER,C)}else{const j=S.textures;for(let nt=0;nt<j.length;nt++){const J=j[nt],Ct=o.convert(J.format,J.colorSpace),dt=o.convert(J.type),_t=y(J.internalFormat,Ct,dt,J.colorSpace),ee=Kt(S);X&&Jt(S)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,ee,_t,S.width,S.height):Jt(S)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,ee,_t,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,_t,S.width,S.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function At(C,S){if(S&&S.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(s.FRAMEBUFFER,C),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const j=n.get(S.depthTexture);j.__renderTarget=S,(!j.__webglTexture||S.depthTexture.image.width!==S.width||S.depthTexture.image.height!==S.height)&&(S.depthTexture.image.width=S.width,S.depthTexture.image.height=S.height,S.depthTexture.needsUpdate=!0),I(S.depthTexture,0);const nt=j.__webglTexture,J=Kt(S);if(S.depthTexture.format===ys)Jt(S)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,nt,0,J):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,nt,0);else if(S.depthTexture.format===As)Jt(S)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,nt,0,J):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,nt,0);else throw new Error("Unknown depthTexture format")}function Nt(C){const S=n.get(C),X=C.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==C.depthTexture){const j=C.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),j){const nt=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,j.removeEventListener("dispose",nt)};j.addEventListener("dispose",nt),S.__depthDisposeCallback=nt}S.__boundDepthTexture=j}if(C.depthTexture&&!S.__autoAllocateDepthBuffer){if(X)throw new Error("target.depthTexture not supported in Cube render targets");At(S.__webglFramebuffer,C)}else if(X){S.__webglDepthbuffer=[];for(let j=0;j<6;j++)if(e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer[j]),S.__webglDepthbuffer[j]===void 0)S.__webglDepthbuffer[j]=s.createRenderbuffer(),rt(S.__webglDepthbuffer[j],C,!1);else{const nt=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,J=S.__webglDepthbuffer[j];s.bindRenderbuffer(s.RENDERBUFFER,J),s.framebufferRenderbuffer(s.FRAMEBUFFER,nt,s.RENDERBUFFER,J)}}else if(e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=s.createRenderbuffer(),rt(S.__webglDepthbuffer,C,!1);else{const j=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,nt=S.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,nt),s.framebufferRenderbuffer(s.FRAMEBUFFER,j,s.RENDERBUFFER,nt)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function Bt(C,S,X){const j=n.get(C);S!==void 0&&gt(j.__webglFramebuffer,C,C.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),X!==void 0&&Nt(C)}function pe(C){const S=C.texture,X=n.get(C),j=n.get(S);C.addEventListener("dispose",T);const nt=C.textures,J=C.isWebGLCubeRenderTarget===!0,Ct=nt.length>1;if(Ct||(j.__webglTexture===void 0&&(j.__webglTexture=s.createTexture()),j.__version=S.version,r.memory.textures++),J){X.__webglFramebuffer=[];for(let dt=0;dt<6;dt++)if(S.mipmaps&&S.mipmaps.length>0){X.__webglFramebuffer[dt]=[];for(let _t=0;_t<S.mipmaps.length;_t++)X.__webglFramebuffer[dt][_t]=s.createFramebuffer()}else X.__webglFramebuffer[dt]=s.createFramebuffer()}else{if(S.mipmaps&&S.mipmaps.length>0){X.__webglFramebuffer=[];for(let dt=0;dt<S.mipmaps.length;dt++)X.__webglFramebuffer[dt]=s.createFramebuffer()}else X.__webglFramebuffer=s.createFramebuffer();if(Ct)for(let dt=0,_t=nt.length;dt<_t;dt++){const ee=n.get(nt[dt]);ee.__webglTexture===void 0&&(ee.__webglTexture=s.createTexture(),r.memory.textures++)}if(C.samples>0&&Jt(C)===!1){X.__webglMultisampledFramebuffer=s.createFramebuffer(),X.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,X.__webglMultisampledFramebuffer);for(let dt=0;dt<nt.length;dt++){const _t=nt[dt];X.__webglColorRenderbuffer[dt]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,X.__webglColorRenderbuffer[dt]);const ee=o.convert(_t.format,_t.colorSpace),st=o.convert(_t.type),xt=y(_t.internalFormat,ee,st,_t.colorSpace,C.isXRRenderTarget===!0),Ut=Kt(C);s.renderbufferStorageMultisample(s.RENDERBUFFER,Ut,xt,C.width,C.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+dt,s.RENDERBUFFER,X.__webglColorRenderbuffer[dt])}s.bindRenderbuffer(s.RENDERBUFFER,null),C.depthBuffer&&(X.__webglDepthRenderbuffer=s.createRenderbuffer(),rt(X.__webglDepthRenderbuffer,C,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(J){e.bindTexture(s.TEXTURE_CUBE_MAP,j.__webglTexture),ht(s.TEXTURE_CUBE_MAP,S);for(let dt=0;dt<6;dt++)if(S.mipmaps&&S.mipmaps.length>0)for(let _t=0;_t<S.mipmaps.length;_t++)gt(X.__webglFramebuffer[dt][_t],C,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,_t);else gt(X.__webglFramebuffer[dt],C,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0);g(S)&&m(s.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Ct){for(let dt=0,_t=nt.length;dt<_t;dt++){const ee=nt[dt],st=n.get(ee);e.bindTexture(s.TEXTURE_2D,st.__webglTexture),ht(s.TEXTURE_2D,ee),gt(X.__webglFramebuffer,C,ee,s.COLOR_ATTACHMENT0+dt,s.TEXTURE_2D,0),g(ee)&&m(s.TEXTURE_2D)}e.unbindTexture()}else{let dt=s.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(dt=C.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(dt,j.__webglTexture),ht(dt,S),S.mipmaps&&S.mipmaps.length>0)for(let _t=0;_t<S.mipmaps.length;_t++)gt(X.__webglFramebuffer[_t],C,S,s.COLOR_ATTACHMENT0,dt,_t);else gt(X.__webglFramebuffer,C,S,s.COLOR_ATTACHMENT0,dt,0);g(S)&&m(dt),e.unbindTexture()}C.depthBuffer&&Nt(C)}function Zt(C){const S=C.textures;for(let X=0,j=S.length;X<j;X++){const nt=S[X];if(g(nt)){const J=x(C),Ct=n.get(nt).__webglTexture;e.bindTexture(J,Ct),m(J),e.unbindTexture()}}}const he=[],O=[];function hn(C){if(C.samples>0){if(Jt(C)===!1){const S=C.textures,X=C.width,j=C.height;let nt=s.COLOR_BUFFER_BIT;const J=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Ct=n.get(C),dt=S.length>1;if(dt)for(let _t=0;_t<S.length;_t++)e.bindFramebuffer(s.FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+_t,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,Ct.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+_t,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Ct.__webglFramebuffer);for(let _t=0;_t<S.length;_t++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(nt|=s.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(nt|=s.STENCIL_BUFFER_BIT)),dt){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,Ct.__webglColorRenderbuffer[_t]);const ee=n.get(S[_t]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,ee,0)}s.blitFramebuffer(0,0,X,j,0,0,X,j,nt,s.NEAREST),l===!0&&(he.length=0,O.length=0,he.push(s.COLOR_ATTACHMENT0+_t),C.depthBuffer&&C.resolveDepthBuffer===!1&&(he.push(J),O.push(J),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,O)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,he))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),dt)for(let _t=0;_t<S.length;_t++){e.bindFramebuffer(s.FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+_t,s.RENDERBUFFER,Ct.__webglColorRenderbuffer[_t]);const ee=n.get(S[_t]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,Ct.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+_t,s.TEXTURE_2D,ee,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Ct.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.resolveDepthBuffer===!1&&l){const S=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[S])}}}function Kt(C){return Math.min(i.maxSamples,C.samples)}function Jt(C){const S=n.get(C);return C.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function zt(C){const S=r.render.frame;h.get(C)!==S&&(h.set(C,S),C.update())}function me(C,S){const X=C.colorSpace,j=C.format,nt=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||X!==Rs&&X!==hi&&(ne.getTransfer(X)===le?(j!==Tn||nt!==Qn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",X)),S}function Lt(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=R,this.resetTextureUnits=G,this.setTexture2D=I,this.setTexture2DArray=k,this.setTexture3D=B,this.setTextureCube=W,this.rebindTextures=Bt,this.setupRenderTarget=pe,this.updateRenderTargetMipmap=Zt,this.updateMultisampleRenderTarget=hn,this.setupDepthRenderbuffer=Nt,this.setupFrameBufferTexture=gt,this.useMultisampledRTT=Jt}function i_(s,t){function e(n,i=hi){let o;const r=ne.getTransfer(i);if(n===Qn)return s.UNSIGNED_BYTE;if(n===El)return s.UNSIGNED_SHORT_4_4_4_4;if(n===Tl)return s.UNSIGNED_SHORT_5_5_5_1;if(n===od)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===id)return s.BYTE;if(n===sd)return s.SHORT;if(n===lo)return s.UNSIGNED_SHORT;if(n===wl)return s.INT;if(n===Oi)return s.UNSIGNED_INT;if(n===Un)return s.FLOAT;if(n===_o)return s.HALF_FLOAT;if(n===rd)return s.ALPHA;if(n===ad)return s.RGB;if(n===Tn)return s.RGBA;if(n===ld)return s.LUMINANCE;if(n===cd)return s.LUMINANCE_ALPHA;if(n===ys)return s.DEPTH_COMPONENT;if(n===As)return s.DEPTH_STENCIL;if(n===Al)return s.RED;if(n===Cl)return s.RED_INTEGER;if(n===hd)return s.RG;if(n===Rl)return s.RG_INTEGER;if(n===Pl)return s.RGBA_INTEGER;if(n===Qo||n===tr||n===er||n===nr)if(r===le)if(o=t.get("WEBGL_compressed_texture_s3tc_srgb"),o!==null){if(n===Qo)return o.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===tr)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===er)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===nr)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(o=t.get("WEBGL_compressed_texture_s3tc"),o!==null){if(n===Qo)return o.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===tr)return o.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===er)return o.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===nr)return o.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ia||n===za||n===Ua||n===Na)if(o=t.get("WEBGL_compressed_texture_pvrtc"),o!==null){if(n===Ia)return o.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===za)return o.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Ua)return o.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Na)return o.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Fa||n===Ba||n===Oa)if(o=t.get("WEBGL_compressed_texture_etc"),o!==null){if(n===Fa||n===Ba)return r===le?o.COMPRESSED_SRGB8_ETC2:o.COMPRESSED_RGB8_ETC2;if(n===Oa)return r===le?o.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:o.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===ka||n===Ha||n===Va||n===Ga||n===Wa||n===Xa||n===Ya||n===qa||n===Za||n===$a||n===Ka||n===Ja||n===ja||n===Qa)if(o=t.get("WEBGL_compressed_texture_astc"),o!==null){if(n===ka)return r===le?o.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:o.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Ha)return r===le?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:o.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Va)return r===le?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:o.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Ga)return r===le?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:o.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Wa)return r===le?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:o.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Xa)return r===le?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:o.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Ya)return r===le?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:o.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===qa)return r===le?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:o.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Za)return r===le?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:o.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===$a)return r===le?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:o.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Ka)return r===le?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:o.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Ja)return r===le?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:o.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===ja)return r===le?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:o.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Qa)return r===le?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:o.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ir||n===tl||n===el)if(o=t.get("EXT_texture_compression_bptc"),o!==null){if(n===ir)return r===le?o.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:o.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===tl)return o.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===el)return o.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===dd||n===nl||n===il||n===sl)if(o=t.get("EXT_texture_compression_rgtc"),o!==null){if(n===ir)return o.COMPRESSED_RED_RGTC1_EXT;if(n===nl)return o.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===il)return o.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===sl)return o.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ts?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}class s_ extends _n{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class Me extends Te{constructor(){super(),this.isGroup=!0,this.type="Group"}}const o_={type:"move"};class oa{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Me,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Me,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new A,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new A),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Me,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new A,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new A),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,o=null,r=null;const a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){r=!0;for(const _ of t.hand.values()){const g=e.getJointPose(_,n),m=this._getHandJoint(c,_);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}const h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],u=h.position.distanceTo(d.position),f=.02,p=.005;c.inputState.pinching&&u>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&u<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(o=e.getPose(t.gripSpace,n),o!==null&&(l.matrix.fromArray(o.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,o.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(o.linearVelocity)):l.hasLinearVelocity=!1,o.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(o.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&o!==null&&(i=o),i!==null&&(a.matrix.fromArray(i.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,i.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(i.linearVelocity)):a.hasLinearVelocity=!1,i.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(i.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(o_)))}return a!==null&&(a.visible=i!==null),l!==null&&(l.visible=o!==null),c!==null&&(c.visible=r!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new Me;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}const r_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,a_=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class l_{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const i=new He,o=t.properties.get(i);o.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new vi({vertexShader:r_,fragmentShader:a_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new bt(new Jn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class c_ extends Ps{constructor(t,e){super();const n=this;let i=null,o=1,r=null,a="local-floor",l=1,c=null,h=null,d=null,u=null,f=null,p=null;const _=new l_,g=e.getContextAttributes();let m=null,x=null;const y=[],v=[],L=new ut;let E=null;const T=new _n;T.viewport=new ye;const P=new _n;P.viewport=new ye;const b=[T,P],M=new s_;let D=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let tt=y[Z];return tt===void 0&&(tt=new oa,y[Z]=tt),tt.getTargetRaySpace()},this.getControllerGrip=function(Z){let tt=y[Z];return tt===void 0&&(tt=new oa,y[Z]=tt),tt.getGripSpace()},this.getHand=function(Z){let tt=y[Z];return tt===void 0&&(tt=new oa,y[Z]=tt),tt.getHandSpace()};function R(Z){const tt=v.indexOf(Z.inputSource);if(tt===-1)return;const gt=y[tt];gt!==void 0&&(gt.update(Z.inputSource,Z.frame,c||r),gt.dispatchEvent({type:Z.type,data:Z.inputSource}))}function N(){i.removeEventListener("select",R),i.removeEventListener("selectstart",R),i.removeEventListener("selectend",R),i.removeEventListener("squeeze",R),i.removeEventListener("squeezestart",R),i.removeEventListener("squeezeend",R),i.removeEventListener("end",N),i.removeEventListener("inputsourceschange",I);for(let Z=0;Z<y.length;Z++){const tt=v[Z];tt!==null&&(v[Z]=null,y[Z].disconnect(tt))}D=null,G=null,_.reset(),t.setRenderTarget(m),f=null,u=null,d=null,i=null,x=null,Pt.stop(),n.isPresenting=!1,t.setPixelRatio(E),t.setSize(L.width,L.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){o=Z,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){a=Z,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||r},this.setReferenceSpace=function(Z){c=Z},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return d},this.getFrame=function(){return p},this.getSession=function(){return i},this.setSession=async function(Z){if(i=Z,i!==null){if(m=t.getRenderTarget(),i.addEventListener("select",R),i.addEventListener("selectstart",R),i.addEventListener("selectend",R),i.addEventListener("squeeze",R),i.addEventListener("squeezestart",R),i.addEventListener("squeezeend",R),i.addEventListener("end",N),i.addEventListener("inputsourceschange",I),g.xrCompatible!==!0&&await e.makeXRCompatible(),E=t.getPixelRatio(),t.getSize(L),i.renderState.layers===void 0){const tt={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:o};f=new XRWebGLLayer(i,e,tt),i.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),x=new ki(f.framebufferWidth,f.framebufferHeight,{format:Tn,type:Qn,colorSpace:t.outputColorSpace,stencilBuffer:g.stencil})}else{let tt=null,gt=null,rt=null;g.depth&&(rt=g.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,tt=g.stencil?As:ys,gt=g.stencil?Ts:Oi);const At={colorFormat:e.RGBA8,depthFormat:rt,scaleFactor:o};d=new XRWebGLBinding(i,e),u=d.createProjectionLayer(At),i.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),x=new ki(u.textureWidth,u.textureHeight,{format:Tn,type:Qn,depthTexture:new Td(u.textureWidth,u.textureHeight,gt,void 0,void 0,void 0,void 0,void 0,void 0,tt),stencilBuffer:g.stencil,colorSpace:t.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(l),c=null,r=await i.requestReferenceSpace(a),Pt.setContext(i),Pt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function I(Z){for(let tt=0;tt<Z.removed.length;tt++){const gt=Z.removed[tt],rt=v.indexOf(gt);rt>=0&&(v[rt]=null,y[rt].disconnect(gt))}for(let tt=0;tt<Z.added.length;tt++){const gt=Z.added[tt];let rt=v.indexOf(gt);if(rt===-1){for(let Nt=0;Nt<y.length;Nt++)if(Nt>=v.length){v.push(gt),rt=Nt;break}else if(v[Nt]===null){v[Nt]=gt,rt=Nt;break}if(rt===-1)break}const At=y[rt];At&&At.connect(gt)}}const k=new A,B=new A;function W(Z,tt,gt){k.setFromMatrixPosition(tt.matrixWorld),B.setFromMatrixPosition(gt.matrixWorld);const rt=k.distanceTo(B),At=tt.projectionMatrix.elements,Nt=gt.projectionMatrix.elements,Bt=At[14]/(At[10]-1),pe=At[14]/(At[10]+1),Zt=(At[9]+1)/At[5],he=(At[9]-1)/At[5],O=(At[8]-1)/At[0],hn=(Nt[8]+1)/Nt[0],Kt=Bt*O,Jt=Bt*hn,zt=rt/(-O+hn),me=zt*-O;if(tt.matrixWorld.decompose(Z.position,Z.quaternion,Z.scale),Z.translateX(me),Z.translateZ(zt),Z.matrixWorld.compose(Z.position,Z.quaternion,Z.scale),Z.matrixWorldInverse.copy(Z.matrixWorld).invert(),At[10]===-1)Z.projectionMatrix.copy(tt.projectionMatrix),Z.projectionMatrixInverse.copy(tt.projectionMatrixInverse);else{const Lt=Bt+zt,C=pe+zt,S=Kt-me,X=Jt+(rt-me),j=Zt*pe/C*Lt,nt=he*pe/C*Lt;Z.projectionMatrix.makePerspective(S,X,j,nt,Lt,C),Z.projectionMatrixInverse.copy(Z.projectionMatrix).invert()}}function K(Z,tt){tt===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(tt.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(i===null)return;let tt=Z.near,gt=Z.far;_.texture!==null&&(_.depthNear>0&&(tt=_.depthNear),_.depthFar>0&&(gt=_.depthFar)),M.near=P.near=T.near=tt,M.far=P.far=T.far=gt,(D!==M.near||G!==M.far)&&(i.updateRenderState({depthNear:M.near,depthFar:M.far}),D=M.near,G=M.far),T.layers.mask=Z.layers.mask|2,P.layers.mask=Z.layers.mask|4,M.layers.mask=T.layers.mask|P.layers.mask;const rt=Z.parent,At=M.cameras;K(M,rt);for(let Nt=0;Nt<At.length;Nt++)K(At[Nt],rt);At.length===2?W(M,T,P):M.projectionMatrix.copy(T.projectionMatrix),et(Z,M,rt)};function et(Z,tt,gt){gt===null?Z.matrix.copy(tt.matrixWorld):(Z.matrix.copy(gt.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(tt.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(tt.projectionMatrix),Z.projectionMatrixInverse.copy(tt.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=rl*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(u===null&&f===null))return l},this.setFoveation=function(Z){l=Z,u!==null&&(u.fixedFoveation=Z),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Z)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(M)};let it=null;function ht(Z,tt){if(h=tt.getViewerPose(c||r),p=tt,h!==null){const gt=h.views;f!==null&&(t.setRenderTargetFramebuffer(x,f.framebuffer),t.setRenderTarget(x));let rt=!1;gt.length!==M.cameras.length&&(M.cameras.length=0,rt=!0);for(let Nt=0;Nt<gt.length;Nt++){const Bt=gt[Nt];let pe=null;if(f!==null)pe=f.getViewport(Bt);else{const he=d.getViewSubImage(u,Bt);pe=he.viewport,Nt===0&&(t.setRenderTargetTextures(x,he.colorTexture,u.ignoreDepthValues?void 0:he.depthStencilTexture),t.setRenderTarget(x))}let Zt=b[Nt];Zt===void 0&&(Zt=new _n,Zt.layers.enable(Nt),Zt.viewport=new ye,b[Nt]=Zt),Zt.matrix.fromArray(Bt.transform.matrix),Zt.matrix.decompose(Zt.position,Zt.quaternion,Zt.scale),Zt.projectionMatrix.fromArray(Bt.projectionMatrix),Zt.projectionMatrixInverse.copy(Zt.projectionMatrix).invert(),Zt.viewport.set(pe.x,pe.y,pe.width,pe.height),Nt===0&&(M.matrix.copy(Zt.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),rt===!0&&M.cameras.push(Zt)}const At=i.enabledFeatures;if(At&&At.includes("depth-sensing")){const Nt=d.getDepthInformation(gt[0]);Nt&&Nt.isValid&&Nt.texture&&_.init(t,Nt,i.renderState)}}for(let gt=0;gt<y.length;gt++){const rt=v[gt],At=y[gt];rt!==null&&At!==void 0&&At.update(rt,tt,c||r)}it&&it(Z,tt),tt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:tt}),p=null}const Pt=new wd;Pt.setAnimationLoop(ht),this.setAnimationLoop=function(Z){it=Z},this.dispose=function(){}}}const Ti=new qe,h_=new se;function d_(s,t){function e(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,Md(s)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function i(g,m,x,y,v){m.isMeshBasicMaterial||m.isMeshLambertMaterial?o(g,m):m.isMeshToonMaterial?(o(g,m),d(g,m)):m.isMeshPhongMaterial?(o(g,m),h(g,m)):m.isMeshStandardMaterial?(o(g,m),u(g,m),m.isMeshPhysicalMaterial&&f(g,m,v)):m.isMeshMatcapMaterial?(o(g,m),p(g,m)):m.isMeshDepthMaterial?o(g,m):m.isMeshDistanceMaterial?(o(g,m),_(g,m)):m.isMeshNormalMaterial?o(g,m):m.isLineBasicMaterial?(r(g,m),m.isLineDashedMaterial&&a(g,m)):m.isPointsMaterial?l(g,m,x,y):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function o(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,e(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===Ke&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,e(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===Ke&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,e(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,e(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);const x=t.get(m),y=x.envMap,v=x.envMapRotation;y&&(g.envMap.value=y,Ti.copy(v),Ti.x*=-1,Ti.y*=-1,Ti.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(Ti.y*=-1,Ti.z*=-1),g.envMapRotation.value.setFromMatrix4(h_.makeRotationFromEuler(Ti)),g.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,g.aoMapTransform))}function r(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform))}function a(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,x,y){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*x,g.scale.value=y*.5,m.map&&(g.map.value=m.map,e(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function h(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function d(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function u(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function f(g,m,x){g.ior.value=m.ior,m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Ke&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=x.texture,g.transmissionSamplerSize.value.set(x.width,x.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function _(g,m){const x=t.get(m).light;g.referencePosition.value.setFromMatrixPosition(x.matrixWorld),g.nearDistance.value=x.shadow.camera.near,g.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function u_(s,t,e,n){let i={},o={},r=[];const a=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(x,y){const v=y.program;n.uniformBlockBinding(x,v)}function c(x,y){let v=i[x.id];v===void 0&&(p(x),v=h(x),i[x.id]=v,x.addEventListener("dispose",g));const L=y.program;n.updateUBOMapping(x,L);const E=t.render.frame;o[x.id]!==E&&(u(x),o[x.id]=E)}function h(x){const y=d();x.__bindingPointIndex=y;const v=s.createBuffer(),L=x.__size,E=x.usage;return s.bindBuffer(s.UNIFORM_BUFFER,v),s.bufferData(s.UNIFORM_BUFFER,L,E),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,y,v),v}function d(){for(let x=0;x<a;x++)if(r.indexOf(x)===-1)return r.push(x),x;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(x){const y=i[x.id],v=x.uniforms,L=x.__cache;s.bindBuffer(s.UNIFORM_BUFFER,y);for(let E=0,T=v.length;E<T;E++){const P=Array.isArray(v[E])?v[E]:[v[E]];for(let b=0,M=P.length;b<M;b++){const D=P[b];if(f(D,E,b,L)===!0){const G=D.__offset,R=Array.isArray(D.value)?D.value:[D.value];let N=0;for(let I=0;I<R.length;I++){const k=R[I],B=_(k);typeof k=="number"||typeof k=="boolean"?(D.__data[0]=k,s.bufferSubData(s.UNIFORM_BUFFER,G+N,D.__data)):k.isMatrix3?(D.__data[0]=k.elements[0],D.__data[1]=k.elements[1],D.__data[2]=k.elements[2],D.__data[3]=0,D.__data[4]=k.elements[3],D.__data[5]=k.elements[4],D.__data[6]=k.elements[5],D.__data[7]=0,D.__data[8]=k.elements[6],D.__data[9]=k.elements[7],D.__data[10]=k.elements[8],D.__data[11]=0):(k.toArray(D.__data,N),N+=B.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,G,D.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function f(x,y,v,L){const E=x.value,T=y+"_"+v;if(L[T]===void 0)return typeof E=="number"||typeof E=="boolean"?L[T]=E:L[T]=E.clone(),!0;{const P=L[T];if(typeof E=="number"||typeof E=="boolean"){if(P!==E)return L[T]=E,!0}else if(P.equals(E)===!1)return P.copy(E),!0}return!1}function p(x){const y=x.uniforms;let v=0;const L=16;for(let T=0,P=y.length;T<P;T++){const b=Array.isArray(y[T])?y[T]:[y[T]];for(let M=0,D=b.length;M<D;M++){const G=b[M],R=Array.isArray(G.value)?G.value:[G.value];for(let N=0,I=R.length;N<I;N++){const k=R[N],B=_(k),W=v%L,K=W%B.boundary,et=W+K;v+=K,et!==0&&L-et<B.storage&&(v+=L-et),G.__data=new Float32Array(B.storage/Float32Array.BYTES_PER_ELEMENT),G.__offset=v,v+=B.storage}}}const E=v%L;return E>0&&(v+=L-E),x.__size=v,x.__cache={},this}function _(x){const y={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(y.boundary=4,y.storage=4):x.isVector2?(y.boundary=8,y.storage=8):x.isVector3||x.isColor?(y.boundary=16,y.storage=12):x.isVector4?(y.boundary=16,y.storage=16):x.isMatrix3?(y.boundary=48,y.storage=48):x.isMatrix4?(y.boundary=64,y.storage=64):x.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",x),y}function g(x){const y=x.target;y.removeEventListener("dispose",g);const v=r.indexOf(y.__bindingPointIndex);r.splice(v,1),s.deleteBuffer(i[y.id]),delete i[y.id],delete o[y.id]}function m(){for(const x in i)s.deleteBuffer(i[x]);r=[],i={},o={}}return{bind:l,update:c,dispose:m}}class f_{constructor(t={}){const{canvas:e=Qu(),context:n=null,depth:i=!0,stencil:o=!1,alpha:r=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reverseDepthBuffer:u=!1}=t;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=r;const p=new Uint32Array(4),_=new Int32Array(4);let g=null,m=null;const x=[],y=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=$e,this.toneMapping=pi,this.toneMappingExposure=1;const v=this;let L=!1,E=0,T=0,P=null,b=-1,M=null;const D=new ye,G=new ye;let R=null;const N=new St(0);let I=0,k=e.width,B=e.height,W=1,K=null,et=null;const it=new ye(0,0,k,B),ht=new ye(0,0,k,B);let Pt=!1;const Z=new Dl;let tt=!1,gt=!1;const rt=new se,At=new se,Nt=new A,Bt=new ye,pe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Zt=!1;function he(){return P===null?W:1}let O=n;function hn(w,H){return e.getContext(w,H)}try{const w={alpha:!0,depth:i,stencil:o,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${bl}`),e.addEventListener("webglcontextlost",Q,!1),e.addEventListener("webglcontextrestored",mt,!1),e.addEventListener("webglcontextcreationerror",ft,!1),O===null){const H="webgl2";if(O=hn(H,w),O===null)throw hn(H)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw console.error("THREE.WebGLRenderer: "+w.message),w}let Kt,Jt,zt,me,Lt,C,S,X,j,nt,J,Ct,dt,_t,ee,st,xt,Ut,Ot,vt,jt,Wt,de,F;function ct(){Kt=new x0(O),Kt.init(),Wt=new i_(O,Kt),Jt=new u0(O,Kt,t,Wt),zt=new t_(O,Kt),Jt.reverseDepthBuffer&&u&&zt.buffers.depth.setReversed(!0),me=new M0(O),Lt=new Og,C=new n_(O,Kt,zt,Lt,Jt,Wt,me),S=new p0(v),X=new _0(v),j=new Cf(O),de=new h0(O,j),nt=new v0(O,j,me,de),J=new S0(O,nt,j,me),Ot=new b0(O,Jt,C),st=new f0(Lt),Ct=new Bg(v,S,X,Kt,Jt,de,st),dt=new d_(v,Lt),_t=new Hg,ee=new qg(Kt),Ut=new c0(v,S,X,zt,J,f,l),xt=new jg(v,J,Jt),F=new u_(O,me,Jt,zt),vt=new d0(O,Kt,me),jt=new y0(O,Kt,me),me.programs=Ct.programs,v.capabilities=Jt,v.extensions=Kt,v.properties=Lt,v.renderLists=_t,v.shadowMap=xt,v.state=zt,v.info=me}ct();const $=new c_(v,O);this.xr=$,this.getContext=function(){return O},this.getContextAttributes=function(){return O.getContextAttributes()},this.forceContextLoss=function(){const w=Kt.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){const w=Kt.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return W},this.setPixelRatio=function(w){w!==void 0&&(W=w,this.setSize(k,B,!1))},this.getSize=function(w){return w.set(k,B)},this.setSize=function(w,H,Y=!0){if($.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}k=w,B=H,e.width=Math.floor(w*W),e.height=Math.floor(H*W),Y===!0&&(e.style.width=w+"px",e.style.height=H+"px"),this.setViewport(0,0,w,H)},this.getDrawingBufferSize=function(w){return w.set(k*W,B*W).floor()},this.setDrawingBufferSize=function(w,H,Y){k=w,B=H,W=Y,e.width=Math.floor(w*Y),e.height=Math.floor(H*Y),this.setViewport(0,0,w,H)},this.getCurrentViewport=function(w){return w.copy(D)},this.getViewport=function(w){return w.copy(it)},this.setViewport=function(w,H,Y,q){w.isVector4?it.set(w.x,w.y,w.z,w.w):it.set(w,H,Y,q),zt.viewport(D.copy(it).multiplyScalar(W).round())},this.getScissor=function(w){return w.copy(ht)},this.setScissor=function(w,H,Y,q){w.isVector4?ht.set(w.x,w.y,w.z,w.w):ht.set(w,H,Y,q),zt.scissor(G.copy(ht).multiplyScalar(W).round())},this.getScissorTest=function(){return Pt},this.setScissorTest=function(w){zt.setScissorTest(Pt=w)},this.setOpaqueSort=function(w){K=w},this.setTransparentSort=function(w){et=w},this.getClearColor=function(w){return w.copy(Ut.getClearColor())},this.setClearColor=function(){Ut.setClearColor.apply(Ut,arguments)},this.getClearAlpha=function(){return Ut.getClearAlpha()},this.setClearAlpha=function(){Ut.setClearAlpha.apply(Ut,arguments)},this.clear=function(w=!0,H=!0,Y=!0){let q=0;if(w){let V=!1;if(P!==null){const ot=P.texture.format;V=ot===Pl||ot===Rl||ot===Cl}if(V){const ot=P.texture.type,pt=ot===Qn||ot===Oi||ot===lo||ot===Ts||ot===El||ot===Tl,wt=Ut.getClearColor(),Et=Ut.getClearAlpha(),kt=wt.r,Gt=wt.g,Tt=wt.b;pt?(p[0]=kt,p[1]=Gt,p[2]=Tt,p[3]=Et,O.clearBufferuiv(O.COLOR,0,p)):(_[0]=kt,_[1]=Gt,_[2]=Tt,_[3]=Et,O.clearBufferiv(O.COLOR,0,_))}else q|=O.COLOR_BUFFER_BIT}H&&(q|=O.DEPTH_BUFFER_BIT),Y&&(q|=O.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),O.clear(q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",Q,!1),e.removeEventListener("webglcontextrestored",mt,!1),e.removeEventListener("webglcontextcreationerror",ft,!1),_t.dispose(),ee.dispose(),Lt.dispose(),S.dispose(),X.dispose(),J.dispose(),de.dispose(),F.dispose(),Ct.dispose(),$.dispose(),$.removeEventListener("sessionstart",sc),$.removeEventListener("sessionend",oc),yi.stop()};function Q(w){w.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),L=!0}function mt(){console.log("THREE.WebGLRenderer: Context Restored."),L=!1;const w=me.autoReset,H=xt.enabled,Y=xt.autoUpdate,q=xt.needsUpdate,V=xt.type;ct(),me.autoReset=w,xt.enabled=H,xt.autoUpdate=Y,xt.needsUpdate=q,xt.type=V}function ft(w){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function Vt(w){const H=w.target;H.removeEventListener("dispose",Vt),ve(H)}function ve(w){Ue(w),Lt.remove(w)}function Ue(w){const H=Lt.get(w).programs;H!==void 0&&(H.forEach(function(Y){Ct.releaseProgram(Y)}),w.isShaderMaterial&&Ct.releaseShaderCache(w))}this.renderBufferDirect=function(w,H,Y,q,V,ot){H===null&&(H=pe);const pt=V.isMesh&&V.matrixWorld.determinant()<0,wt=hu(w,H,Y,q,V);zt.setMaterial(q,pt);let Et=Y.index,kt=1;if(q.wireframe===!0){if(Et=nt.getWireframeAttribute(Y),Et===void 0)return;kt=2}const Gt=Y.drawRange,Tt=Y.attributes.position;let ie=Gt.start*kt,ue=(Gt.start+Gt.count)*kt;ot!==null&&(ie=Math.max(ie,ot.start*kt),ue=Math.min(ue,(ot.start+ot.count)*kt)),Et!==null?(ie=Math.max(ie,0),ue=Math.min(ue,Et.count)):Tt!=null&&(ie=Math.max(ie,0),ue=Math.min(ue,Tt.count));const ge=ue-ie;if(ge<0||ge===1/0)return;de.setup(V,q,wt,Y,Et);let Ze,oe=vt;if(Et!==null&&(Ze=j.get(Et),oe=jt,oe.setIndex(Ze)),V.isMesh)q.wireframe===!0?(zt.setLineWidth(q.wireframeLinewidth*he()),oe.setMode(O.LINES)):oe.setMode(O.TRIANGLES);else if(V.isLine){let Rt=q.linewidth;Rt===void 0&&(Rt=1),zt.setLineWidth(Rt*he()),V.isLineSegments?oe.setMode(O.LINES):V.isLineLoop?oe.setMode(O.LINE_LOOP):oe.setMode(O.LINE_STRIP)}else V.isPoints?oe.setMode(O.POINTS):V.isSprite&&oe.setMode(O.TRIANGLES);if(V.isBatchedMesh)if(V._multiDrawInstances!==null)oe.renderMultiDrawInstances(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount,V._multiDrawInstances);else if(Kt.get("WEBGL_multi_draw"))oe.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else{const Rt=V._multiDrawStarts,Bn=V._multiDrawCounts,re=V._multiDrawCount,Mn=Et?j.get(Et).bytesPerElement:1,Wi=Lt.get(q).currentProgram.getUniforms();for(let je=0;je<re;je++)Wi.setValue(O,"_gl_DrawID",je),oe.render(Rt[je]/Mn,Bn[je])}else if(V.isInstancedMesh)oe.renderInstances(ie,ge,V.count);else if(Y.isInstancedBufferGeometry){const Rt=Y._maxInstanceCount!==void 0?Y._maxInstanceCount:1/0,Bn=Math.min(Y.instanceCount,Rt);oe.renderInstances(ie,ge,Bn)}else oe.render(ie,ge)};function ae(w,H,Y){w.transparent===!0&&w.side===De&&w.forceSinglePass===!1?(w.side=Ke,w.needsUpdate=!0,Mo(w,H,Y),w.side=xi,w.needsUpdate=!0,Mo(w,H,Y),w.side=De):Mo(w,H,Y)}this.compile=function(w,H,Y=null){Y===null&&(Y=w),m=ee.get(Y),m.init(H),y.push(m),Y.traverseVisible(function(V){V.isLight&&V.layers.test(H.layers)&&(m.pushLight(V),V.castShadow&&m.pushShadow(V))}),w!==Y&&w.traverseVisible(function(V){V.isLight&&V.layers.test(H.layers)&&(m.pushLight(V),V.castShadow&&m.pushShadow(V))}),m.setupLights();const q=new Set;return w.traverse(function(V){if(!(V.isMesh||V.isPoints||V.isLine||V.isSprite))return;const ot=V.material;if(ot)if(Array.isArray(ot))for(let pt=0;pt<ot.length;pt++){const wt=ot[pt];ae(wt,Y,V),q.add(wt)}else ae(ot,Y,V),q.add(ot)}),y.pop(),m=null,q},this.compileAsync=function(w,H,Y=null){const q=this.compile(w,H,Y);return new Promise(V=>{function ot(){if(q.forEach(function(pt){Lt.get(pt).currentProgram.isReady()&&q.delete(pt)}),q.size===0){V(w);return}setTimeout(ot,10)}Kt.get("KHR_parallel_shader_compile")!==null?ot():setTimeout(ot,10)})};let yn=null;function Fn(w){yn&&yn(w)}function sc(){yi.stop()}function oc(){yi.start()}const yi=new wd;yi.setAnimationLoop(Fn),typeof self<"u"&&yi.setContext(self),this.setAnimationLoop=function(w){yn=w,$.setAnimationLoop(w),w===null?yi.stop():yi.start()},$.addEventListener("sessionstart",sc),$.addEventListener("sessionend",oc),this.render=function(w,H){if(H!==void 0&&H.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(L===!0)return;if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),H.parent===null&&H.matrixWorldAutoUpdate===!0&&H.updateMatrixWorld(),$.enabled===!0&&$.isPresenting===!0&&($.cameraAutoUpdate===!0&&$.updateCamera(H),H=$.getCamera()),w.isScene===!0&&w.onBeforeRender(v,w,H,P),m=ee.get(w,y.length),m.init(H),y.push(m),At.multiplyMatrices(H.projectionMatrix,H.matrixWorldInverse),Z.setFromProjectionMatrix(At),gt=this.localClippingEnabled,tt=st.init(this.clippingPlanes,gt),g=_t.get(w,x.length),g.init(),x.push(g),$.enabled===!0&&$.isPresenting===!0){const ot=v.xr.getDepthSensingMesh();ot!==null&&Rr(ot,H,-1/0,v.sortObjects)}Rr(w,H,0,v.sortObjects),g.finish(),v.sortObjects===!0&&g.sort(K,et),Zt=$.enabled===!1||$.isPresenting===!1||$.hasDepthSensing()===!1,Zt&&Ut.addToRenderList(g,w),this.info.render.frame++,tt===!0&&st.beginShadows();const Y=m.state.shadowsArray;xt.render(Y,w,H),tt===!0&&st.endShadows(),this.info.autoReset===!0&&this.info.reset();const q=g.opaque,V=g.transmissive;if(m.setupLights(),H.isArrayCamera){const ot=H.cameras;if(V.length>0)for(let pt=0,wt=ot.length;pt<wt;pt++){const Et=ot[pt];ac(q,V,w,Et)}Zt&&Ut.render(w);for(let pt=0,wt=ot.length;pt<wt;pt++){const Et=ot[pt];rc(g,w,Et,Et.viewport)}}else V.length>0&&ac(q,V,w,H),Zt&&Ut.render(w),rc(g,w,H);P!==null&&(C.updateMultisampleRenderTarget(P),C.updateRenderTargetMipmap(P)),w.isScene===!0&&w.onAfterRender(v,w,H),de.resetDefaultState(),b=-1,M=null,y.pop(),y.length>0?(m=y[y.length-1],tt===!0&&st.setGlobalState(v.clippingPlanes,m.state.camera)):m=null,x.pop(),x.length>0?g=x[x.length-1]:g=null};function Rr(w,H,Y,q){if(w.visible===!1)return;if(w.layers.test(H.layers)){if(w.isGroup)Y=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(H);else if(w.isLight)m.pushLight(w),w.castShadow&&m.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||Z.intersectsSprite(w)){q&&Bt.setFromMatrixPosition(w.matrixWorld).applyMatrix4(At);const pt=J.update(w),wt=w.material;wt.visible&&g.push(w,pt,wt,Y,Bt.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||Z.intersectsObject(w))){const pt=J.update(w),wt=w.material;if(q&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Bt.copy(w.boundingSphere.center)):(pt.boundingSphere===null&&pt.computeBoundingSphere(),Bt.copy(pt.boundingSphere.center)),Bt.applyMatrix4(w.matrixWorld).applyMatrix4(At)),Array.isArray(wt)){const Et=pt.groups;for(let kt=0,Gt=Et.length;kt<Gt;kt++){const Tt=Et[kt],ie=wt[Tt.materialIndex];ie&&ie.visible&&g.push(w,pt,ie,Y,Bt.z,Tt)}}else wt.visible&&g.push(w,pt,wt,Y,Bt.z,null)}}const ot=w.children;for(let pt=0,wt=ot.length;pt<wt;pt++)Rr(ot[pt],H,Y,q)}function rc(w,H,Y,q){const V=w.opaque,ot=w.transmissive,pt=w.transparent;m.setupLightsView(Y),tt===!0&&st.setGlobalState(v.clippingPlanes,Y),q&&zt.viewport(D.copy(q)),V.length>0&&yo(V,H,Y),ot.length>0&&yo(ot,H,Y),pt.length>0&&yo(pt,H,Y),zt.buffers.depth.setTest(!0),zt.buffers.depth.setMask(!0),zt.buffers.color.setMask(!0),zt.setPolygonOffset(!1)}function ac(w,H,Y,q){if((Y.isScene===!0?Y.overrideMaterial:null)!==null)return;m.state.transmissionRenderTarget[q.id]===void 0&&(m.state.transmissionRenderTarget[q.id]=new ki(1,1,{generateMipmaps:!0,type:Kt.has("EXT_color_buffer_half_float")||Kt.has("EXT_color_buffer_float")?_o:Qn,minFilter:zi,samples:4,stencilBuffer:o,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ne.workingColorSpace}));const ot=m.state.transmissionRenderTarget[q.id],pt=q.viewport||D;ot.setSize(pt.z,pt.w);const wt=v.getRenderTarget();v.setRenderTarget(ot),v.getClearColor(N),I=v.getClearAlpha(),I<1&&v.setClearColor(16777215,.5),v.clear(),Zt&&Ut.render(Y);const Et=v.toneMapping;v.toneMapping=pi;const kt=q.viewport;if(q.viewport!==void 0&&(q.viewport=void 0),m.setupLightsView(q),tt===!0&&st.setGlobalState(v.clippingPlanes,q),yo(w,Y,q),C.updateMultisampleRenderTarget(ot),C.updateRenderTargetMipmap(ot),Kt.has("WEBGL_multisampled_render_to_texture")===!1){let Gt=!1;for(let Tt=0,ie=H.length;Tt<ie;Tt++){const ue=H[Tt],ge=ue.object,Ze=ue.geometry,oe=ue.material,Rt=ue.group;if(oe.side===De&&ge.layers.test(q.layers)){const Bn=oe.side;oe.side=Ke,oe.needsUpdate=!0,lc(ge,Y,q,Ze,oe,Rt),oe.side=Bn,oe.needsUpdate=!0,Gt=!0}}Gt===!0&&(C.updateMultisampleRenderTarget(ot),C.updateRenderTargetMipmap(ot))}v.setRenderTarget(wt),v.setClearColor(N,I),kt!==void 0&&(q.viewport=kt),v.toneMapping=Et}function yo(w,H,Y){const q=H.isScene===!0?H.overrideMaterial:null;for(let V=0,ot=w.length;V<ot;V++){const pt=w[V],wt=pt.object,Et=pt.geometry,kt=q===null?pt.material:q,Gt=pt.group;wt.layers.test(Y.layers)&&lc(wt,H,Y,Et,kt,Gt)}}function lc(w,H,Y,q,V,ot){w.onBeforeRender(v,H,Y,q,V,ot),w.modelViewMatrix.multiplyMatrices(Y.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),V.onBeforeRender(v,H,Y,q,w,ot),V.transparent===!0&&V.side===De&&V.forceSinglePass===!1?(V.side=Ke,V.needsUpdate=!0,v.renderBufferDirect(Y,H,q,V,w,ot),V.side=xi,V.needsUpdate=!0,v.renderBufferDirect(Y,H,q,V,w,ot),V.side=De):v.renderBufferDirect(Y,H,q,V,w,ot),w.onAfterRender(v,H,Y,q,V,ot)}function Mo(w,H,Y){H.isScene!==!0&&(H=pe);const q=Lt.get(w),V=m.state.lights,ot=m.state.shadowsArray,pt=V.state.version,wt=Ct.getParameters(w,V.state,ot,H,Y),Et=Ct.getProgramCacheKey(wt);let kt=q.programs;q.environment=w.isMeshStandardMaterial?H.environment:null,q.fog=H.fog,q.envMap=(w.isMeshStandardMaterial?X:S).get(w.envMap||q.environment),q.envMapRotation=q.environment!==null&&w.envMap===null?H.environmentRotation:w.envMapRotation,kt===void 0&&(w.addEventListener("dispose",Vt),kt=new Map,q.programs=kt);let Gt=kt.get(Et);if(Gt!==void 0){if(q.currentProgram===Gt&&q.lightsStateVersion===pt)return hc(w,wt),Gt}else wt.uniforms=Ct.getUniforms(w),w.onBeforeCompile(wt,v),Gt=Ct.acquireProgram(wt,Et),kt.set(Et,Gt),q.uniforms=wt.uniforms;const Tt=q.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Tt.clippingPlanes=st.uniform),hc(w,wt),q.needsLights=uu(w),q.lightsStateVersion=pt,q.needsLights&&(Tt.ambientLightColor.value=V.state.ambient,Tt.lightProbe.value=V.state.probe,Tt.directionalLights.value=V.state.directional,Tt.directionalLightShadows.value=V.state.directionalShadow,Tt.spotLights.value=V.state.spot,Tt.spotLightShadows.value=V.state.spotShadow,Tt.rectAreaLights.value=V.state.rectArea,Tt.ltc_1.value=V.state.rectAreaLTC1,Tt.ltc_2.value=V.state.rectAreaLTC2,Tt.pointLights.value=V.state.point,Tt.pointLightShadows.value=V.state.pointShadow,Tt.hemisphereLights.value=V.state.hemi,Tt.directionalShadowMap.value=V.state.directionalShadowMap,Tt.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Tt.spotShadowMap.value=V.state.spotShadowMap,Tt.spotLightMatrix.value=V.state.spotLightMatrix,Tt.spotLightMap.value=V.state.spotLightMap,Tt.pointShadowMap.value=V.state.pointShadowMap,Tt.pointShadowMatrix.value=V.state.pointShadowMatrix),q.currentProgram=Gt,q.uniformsList=null,Gt}function cc(w){if(w.uniformsList===null){const H=w.currentProgram.getUniforms();w.uniformsList=sr.seqWithValue(H.seq,w.uniforms)}return w.uniformsList}function hc(w,H){const Y=Lt.get(w);Y.outputColorSpace=H.outputColorSpace,Y.batching=H.batching,Y.batchingColor=H.batchingColor,Y.instancing=H.instancing,Y.instancingColor=H.instancingColor,Y.instancingMorph=H.instancingMorph,Y.skinning=H.skinning,Y.morphTargets=H.morphTargets,Y.morphNormals=H.morphNormals,Y.morphColors=H.morphColors,Y.morphTargetsCount=H.morphTargetsCount,Y.numClippingPlanes=H.numClippingPlanes,Y.numIntersection=H.numClipIntersection,Y.vertexAlphas=H.vertexAlphas,Y.vertexTangents=H.vertexTangents,Y.toneMapping=H.toneMapping}function hu(w,H,Y,q,V){H.isScene!==!0&&(H=pe),C.resetTextureUnits();const ot=H.fog,pt=q.isMeshStandardMaterial?H.environment:null,wt=P===null?v.outputColorSpace:P.isXRRenderTarget===!0?P.texture.colorSpace:Rs,Et=(q.isMeshStandardMaterial?X:S).get(q.envMap||pt),kt=q.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,Gt=!!Y.attributes.tangent&&(!!q.normalMap||q.anisotropy>0),Tt=!!Y.morphAttributes.position,ie=!!Y.morphAttributes.normal,ue=!!Y.morphAttributes.color;let ge=pi;q.toneMapped&&(P===null||P.isXRRenderTarget===!0)&&(ge=v.toneMapping);const Ze=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,oe=Ze!==void 0?Ze.length:0,Rt=Lt.get(q),Bn=m.state.lights;if(tt===!0&&(gt===!0||w!==M)){const dn=w===M&&q.id===b;st.setState(q,w,dn)}let re=!1;q.version===Rt.__version?(Rt.needsLights&&Rt.lightsStateVersion!==Bn.state.version||Rt.outputColorSpace!==wt||V.isBatchedMesh&&Rt.batching===!1||!V.isBatchedMesh&&Rt.batching===!0||V.isBatchedMesh&&Rt.batchingColor===!0&&V.colorTexture===null||V.isBatchedMesh&&Rt.batchingColor===!1&&V.colorTexture!==null||V.isInstancedMesh&&Rt.instancing===!1||!V.isInstancedMesh&&Rt.instancing===!0||V.isSkinnedMesh&&Rt.skinning===!1||!V.isSkinnedMesh&&Rt.skinning===!0||V.isInstancedMesh&&Rt.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&Rt.instancingColor===!1&&V.instanceColor!==null||V.isInstancedMesh&&Rt.instancingMorph===!0&&V.morphTexture===null||V.isInstancedMesh&&Rt.instancingMorph===!1&&V.morphTexture!==null||Rt.envMap!==Et||q.fog===!0&&Rt.fog!==ot||Rt.numClippingPlanes!==void 0&&(Rt.numClippingPlanes!==st.numPlanes||Rt.numIntersection!==st.numIntersection)||Rt.vertexAlphas!==kt||Rt.vertexTangents!==Gt||Rt.morphTargets!==Tt||Rt.morphNormals!==ie||Rt.morphColors!==ue||Rt.toneMapping!==ge||Rt.morphTargetsCount!==oe)&&(re=!0):(re=!0,Rt.__version=q.version);let Mn=Rt.currentProgram;re===!0&&(Mn=Mo(q,H,V));let Wi=!1,je=!1,Is=!1;const _e=Mn.getUniforms(),Rn=Rt.uniforms;if(zt.useProgram(Mn.program)&&(Wi=!0,je=!0,Is=!0),q.id!==b&&(b=q.id,je=!0),Wi||M!==w){zt.buffers.depth.getReversed()?(rt.copy(w.projectionMatrix),ef(rt),nf(rt),_e.setValue(O,"projectionMatrix",rt)):_e.setValue(O,"projectionMatrix",w.projectionMatrix),_e.setValue(O,"viewMatrix",w.matrixWorldInverse);const ti=_e.map.cameraPosition;ti!==void 0&&ti.setValue(O,Nt.setFromMatrixPosition(w.matrixWorld)),Jt.logarithmicDepthBuffer&&_e.setValue(O,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(q.isMeshPhongMaterial||q.isMeshToonMaterial||q.isMeshLambertMaterial||q.isMeshBasicMaterial||q.isMeshStandardMaterial||q.isShaderMaterial)&&_e.setValue(O,"isOrthographic",w.isOrthographicCamera===!0),M!==w&&(M=w,je=!0,Is=!0)}if(V.isSkinnedMesh){_e.setOptional(O,V,"bindMatrix"),_e.setOptional(O,V,"bindMatrixInverse");const dn=V.skeleton;dn&&(dn.boneTexture===null&&dn.computeBoneTexture(),_e.setValue(O,"boneTexture",dn.boneTexture,C))}V.isBatchedMesh&&(_e.setOptional(O,V,"batchingTexture"),_e.setValue(O,"batchingTexture",V._matricesTexture,C),_e.setOptional(O,V,"batchingIdTexture"),_e.setValue(O,"batchingIdTexture",V._indirectTexture,C),_e.setOptional(O,V,"batchingColorTexture"),V._colorsTexture!==null&&_e.setValue(O,"batchingColorTexture",V._colorsTexture,C));const zs=Y.morphAttributes;if((zs.position!==void 0||zs.normal!==void 0||zs.color!==void 0)&&Ot.update(V,Y,Mn),(je||Rt.receiveShadow!==V.receiveShadow)&&(Rt.receiveShadow=V.receiveShadow,_e.setValue(O,"receiveShadow",V.receiveShadow)),q.isMeshGouraudMaterial&&q.envMap!==null&&(Rn.envMap.value=Et,Rn.flipEnvMap.value=Et.isCubeTexture&&Et.isRenderTargetTexture===!1?-1:1),q.isMeshStandardMaterial&&q.envMap===null&&H.environment!==null&&(Rn.envMapIntensity.value=H.environmentIntensity),je&&(_e.setValue(O,"toneMappingExposure",v.toneMappingExposure),Rt.needsLights&&du(Rn,Is),ot&&q.fog===!0&&dt.refreshFogUniforms(Rn,ot),dt.refreshMaterialUniforms(Rn,q,W,B,m.state.transmissionRenderTarget[w.id]),sr.upload(O,cc(Rt),Rn,C)),q.isShaderMaterial&&q.uniformsNeedUpdate===!0&&(sr.upload(O,cc(Rt),Rn,C),q.uniformsNeedUpdate=!1),q.isSpriteMaterial&&_e.setValue(O,"center",V.center),_e.setValue(O,"modelViewMatrix",V.modelViewMatrix),_e.setValue(O,"normalMatrix",V.normalMatrix),_e.setValue(O,"modelMatrix",V.matrixWorld),q.isShaderMaterial||q.isRawShaderMaterial){const dn=q.uniformsGroups;for(let ti=0,ei=dn.length;ti<ei;ti++){const dc=dn[ti];F.update(dc,Mn),F.bind(dc,Mn)}}return Mn}function du(w,H){w.ambientLightColor.needsUpdate=H,w.lightProbe.needsUpdate=H,w.directionalLights.needsUpdate=H,w.directionalLightShadows.needsUpdate=H,w.pointLights.needsUpdate=H,w.pointLightShadows.needsUpdate=H,w.spotLights.needsUpdate=H,w.spotLightShadows.needsUpdate=H,w.rectAreaLights.needsUpdate=H,w.hemisphereLights.needsUpdate=H}function uu(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return E},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return P},this.setRenderTargetTextures=function(w,H,Y){Lt.get(w.texture).__webglTexture=H,Lt.get(w.depthTexture).__webglTexture=Y;const q=Lt.get(w);q.__hasExternalTextures=!0,q.__autoAllocateDepthBuffer=Y===void 0,q.__autoAllocateDepthBuffer||Kt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),q.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(w,H){const Y=Lt.get(w);Y.__webglFramebuffer=H,Y.__useDefaultFramebuffer=H===void 0},this.setRenderTarget=function(w,H=0,Y=0){P=w,E=H,T=Y;let q=!0,V=null,ot=!1,pt=!1;if(w){const Et=Lt.get(w);if(Et.__useDefaultFramebuffer!==void 0)zt.bindFramebuffer(O.FRAMEBUFFER,null),q=!1;else if(Et.__webglFramebuffer===void 0)C.setupRenderTarget(w);else if(Et.__hasExternalTextures)C.rebindTextures(w,Lt.get(w.texture).__webglTexture,Lt.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){const Tt=w.depthTexture;if(Et.__boundDepthTexture!==Tt){if(Tt!==null&&Lt.has(Tt)&&(w.width!==Tt.image.width||w.height!==Tt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");C.setupDepthRenderbuffer(w)}}const kt=w.texture;(kt.isData3DTexture||kt.isDataArrayTexture||kt.isCompressedArrayTexture)&&(pt=!0);const Gt=Lt.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Gt[H])?V=Gt[H][Y]:V=Gt[H],ot=!0):w.samples>0&&C.useMultisampledRTT(w)===!1?V=Lt.get(w).__webglMultisampledFramebuffer:Array.isArray(Gt)?V=Gt[Y]:V=Gt,D.copy(w.viewport),G.copy(w.scissor),R=w.scissorTest}else D.copy(it).multiplyScalar(W).floor(),G.copy(ht).multiplyScalar(W).floor(),R=Pt;if(zt.bindFramebuffer(O.FRAMEBUFFER,V)&&q&&zt.drawBuffers(w,V),zt.viewport(D),zt.scissor(G),zt.setScissorTest(R),ot){const Et=Lt.get(w.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_CUBE_MAP_POSITIVE_X+H,Et.__webglTexture,Y)}else if(pt){const Et=Lt.get(w.texture),kt=H||0;O.framebufferTextureLayer(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,Et.__webglTexture,Y||0,kt)}b=-1},this.readRenderTargetPixels=function(w,H,Y,q,V,ot,pt){if(!(w&&w.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let wt=Lt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&pt!==void 0&&(wt=wt[pt]),wt){zt.bindFramebuffer(O.FRAMEBUFFER,wt);try{const Et=w.texture,kt=Et.format,Gt=Et.type;if(!Jt.textureFormatReadable(kt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Jt.textureTypeReadable(Gt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}H>=0&&H<=w.width-q&&Y>=0&&Y<=w.height-V&&O.readPixels(H,Y,q,V,Wt.convert(kt),Wt.convert(Gt),ot)}finally{const Et=P!==null?Lt.get(P).__webglFramebuffer:null;zt.bindFramebuffer(O.FRAMEBUFFER,Et)}}},this.readRenderTargetPixelsAsync=async function(w,H,Y,q,V,ot,pt){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let wt=Lt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&pt!==void 0&&(wt=wt[pt]),wt){const Et=w.texture,kt=Et.format,Gt=Et.type;if(!Jt.textureFormatReadable(kt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Jt.textureTypeReadable(Gt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(H>=0&&H<=w.width-q&&Y>=0&&Y<=w.height-V){zt.bindFramebuffer(O.FRAMEBUFFER,wt);const Tt=O.createBuffer();O.bindBuffer(O.PIXEL_PACK_BUFFER,Tt),O.bufferData(O.PIXEL_PACK_BUFFER,ot.byteLength,O.STREAM_READ),O.readPixels(H,Y,q,V,Wt.convert(kt),Wt.convert(Gt),0);const ie=P!==null?Lt.get(P).__webglFramebuffer:null;zt.bindFramebuffer(O.FRAMEBUFFER,ie);const ue=O.fenceSync(O.SYNC_GPU_COMMANDS_COMPLETE,0);return O.flush(),await tf(O,ue,4),O.bindBuffer(O.PIXEL_PACK_BUFFER,Tt),O.getBufferSubData(O.PIXEL_PACK_BUFFER,0,ot),O.deleteBuffer(Tt),O.deleteSync(ue),ot}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(w,H=null,Y=0){w.isTexture!==!0&&(Zs("WebGLRenderer: copyFramebufferToTexture function signature has changed."),H=arguments[0]||null,w=arguments[1]);const q=Math.pow(2,-Y),V=Math.floor(w.image.width*q),ot=Math.floor(w.image.height*q),pt=H!==null?H.x:0,wt=H!==null?H.y:0;C.setTexture2D(w,0),O.copyTexSubImage2D(O.TEXTURE_2D,Y,0,0,pt,wt,V,ot),zt.unbindTexture()},this.copyTextureToTexture=function(w,H,Y=null,q=null,V=0){w.isTexture!==!0&&(Zs("WebGLRenderer: copyTextureToTexture function signature has changed."),q=arguments[0]||null,w=arguments[1],H=arguments[2],V=arguments[3]||0,Y=null);let ot,pt,wt,Et,kt,Gt,Tt,ie,ue;const ge=w.isCompressedTexture?w.mipmaps[V]:w.image;Y!==null?(ot=Y.max.x-Y.min.x,pt=Y.max.y-Y.min.y,wt=Y.isBox3?Y.max.z-Y.min.z:1,Et=Y.min.x,kt=Y.min.y,Gt=Y.isBox3?Y.min.z:0):(ot=ge.width,pt=ge.height,wt=ge.depth||1,Et=0,kt=0,Gt=0),q!==null?(Tt=q.x,ie=q.y,ue=q.z):(Tt=0,ie=0,ue=0);const Ze=Wt.convert(H.format),oe=Wt.convert(H.type);let Rt;H.isData3DTexture?(C.setTexture3D(H,0),Rt=O.TEXTURE_3D):H.isDataArrayTexture||H.isCompressedArrayTexture?(C.setTexture2DArray(H,0),Rt=O.TEXTURE_2D_ARRAY):(C.setTexture2D(H,0),Rt=O.TEXTURE_2D),O.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,H.flipY),O.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,H.premultiplyAlpha),O.pixelStorei(O.UNPACK_ALIGNMENT,H.unpackAlignment);const Bn=O.getParameter(O.UNPACK_ROW_LENGTH),re=O.getParameter(O.UNPACK_IMAGE_HEIGHT),Mn=O.getParameter(O.UNPACK_SKIP_PIXELS),Wi=O.getParameter(O.UNPACK_SKIP_ROWS),je=O.getParameter(O.UNPACK_SKIP_IMAGES);O.pixelStorei(O.UNPACK_ROW_LENGTH,ge.width),O.pixelStorei(O.UNPACK_IMAGE_HEIGHT,ge.height),O.pixelStorei(O.UNPACK_SKIP_PIXELS,Et),O.pixelStorei(O.UNPACK_SKIP_ROWS,kt),O.pixelStorei(O.UNPACK_SKIP_IMAGES,Gt);const Is=w.isDataArrayTexture||w.isData3DTexture,_e=H.isDataArrayTexture||H.isData3DTexture;if(w.isRenderTargetTexture||w.isDepthTexture){const Rn=Lt.get(w),zs=Lt.get(H),dn=Lt.get(Rn.__renderTarget),ti=Lt.get(zs.__renderTarget);zt.bindFramebuffer(O.READ_FRAMEBUFFER,dn.__webglFramebuffer),zt.bindFramebuffer(O.DRAW_FRAMEBUFFER,ti.__webglFramebuffer);for(let ei=0;ei<wt;ei++)Is&&O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Lt.get(w).__webglTexture,V,Gt+ei),w.isDepthTexture?(_e&&O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Lt.get(H).__webglTexture,V,ue+ei),O.blitFramebuffer(Et,kt,ot,pt,Tt,ie,ot,pt,O.DEPTH_BUFFER_BIT,O.NEAREST)):_e?O.copyTexSubImage3D(Rt,V,Tt,ie,ue+ei,Et,kt,ot,pt):O.copyTexSubImage2D(Rt,V,Tt,ie,ue+ei,Et,kt,ot,pt);zt.bindFramebuffer(O.READ_FRAMEBUFFER,null),zt.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else _e?w.isDataTexture||w.isData3DTexture?O.texSubImage3D(Rt,V,Tt,ie,ue,ot,pt,wt,Ze,oe,ge.data):H.isCompressedArrayTexture?O.compressedTexSubImage3D(Rt,V,Tt,ie,ue,ot,pt,wt,Ze,ge.data):O.texSubImage3D(Rt,V,Tt,ie,ue,ot,pt,wt,Ze,oe,ge):w.isDataTexture?O.texSubImage2D(O.TEXTURE_2D,V,Tt,ie,ot,pt,Ze,oe,ge.data):w.isCompressedTexture?O.compressedTexSubImage2D(O.TEXTURE_2D,V,Tt,ie,ge.width,ge.height,Ze,ge.data):O.texSubImage2D(O.TEXTURE_2D,V,Tt,ie,ot,pt,Ze,oe,ge);O.pixelStorei(O.UNPACK_ROW_LENGTH,Bn),O.pixelStorei(O.UNPACK_IMAGE_HEIGHT,re),O.pixelStorei(O.UNPACK_SKIP_PIXELS,Mn),O.pixelStorei(O.UNPACK_SKIP_ROWS,Wi),O.pixelStorei(O.UNPACK_SKIP_IMAGES,je),V===0&&H.generateMipmaps&&O.generateMipmap(Rt),zt.unbindTexture()},this.copyTextureToTexture3D=function(w,H,Y=null,q=null,V=0){return w.isTexture!==!0&&(Zs("WebGLRenderer: copyTextureToTexture3D function signature has changed."),Y=arguments[0]||null,q=arguments[1]||null,w=arguments[2],H=arguments[3],V=arguments[4]||0),Zs('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(w,H,Y,q,V)},this.initRenderTarget=function(w){Lt.get(w).__webglFramebuffer===void 0&&C.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?C.setTextureCube(w,0):w.isData3DTexture?C.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?C.setTexture2DArray(w,0):C.setTexture2D(w,0),zt.unbindTexture()},this.resetState=function(){E=0,T=0,P=null,zt.reset(),de.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Zn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=ne._getDrawingBufferColorSpace(t),e.unpackColorSpace=ne._getUnpackColorSpace()}}class Il{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new St(t),this.near=e,this.far=n}clone(){return new Il(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class p_ extends Te{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new qe,this.environmentIntensity=1,this.environmentRotation=new qe,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class m_{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=ol,this.updateRanges=[],this.version=0,this.uuid=mi()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let i=0,o=this.stride;i<o;i++)this.array[t+i]=e.array[n+i];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=mi()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=mi()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const Ve=new A;class pr{constructor(t,e,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)Ve.fromBufferAttribute(this,e),Ve.applyMatrix4(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ve.fromBufferAttribute(this,e),Ve.applyNormalMatrix(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ve.fromBufferAttribute(this,e),Ve.transformDirection(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=In(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=ce(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=ce(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=ce(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=ce(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=ce(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=In(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=In(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=In(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=In(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=ce(e,this.array),n=ce(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=ce(e,this.array),n=ce(n,this.array),i=ce(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this}setXYZW(t,e,n,i,o){return t=t*this.data.stride+this.offset,this.normalized&&(e=ce(e,this.array),n=ce(n,this.array),i=ce(i,this.array),o=ce(o,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this.data.array[t+3]=o,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let o=0;o<this.itemSize;o++)e.push(this.data.array[i+o])}return new Je(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new pr(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let o=0;o<this.itemSize;o++)e.push(this.data.array[i+o])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class co extends Ds{static get type(){return"SpriteMaterial"}constructor(t){super(),this.isSpriteMaterial=!0,this.color=new St(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let os;const Os=new A,rs=new A,as=new A,ls=new ut,ks=new ut,Dd=new se,Go=new A,Hs=new A,Wo=new A,lh=new ut,ra=new ut,ch=new ut;class zl extends Te{constructor(t=new co){if(super(),this.isSprite=!0,this.type="Sprite",os===void 0){os=new we;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new m_(e,5);os.setIndex([0,1,2,0,2,3]),os.setAttribute("position",new pr(n,3,0,!1)),os.setAttribute("uv",new pr(n,2,3,!1))}this.geometry=os,this.material=t,this.center=new ut(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),rs.setFromMatrixScale(this.matrixWorld),Dd.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),as.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&rs.multiplyScalar(-as.z);const n=this.material.rotation;let i,o;n!==0&&(o=Math.cos(n),i=Math.sin(n));const r=this.center;Xo(Go.set(-.5,-.5,0),as,r,rs,i,o),Xo(Hs.set(.5,-.5,0),as,r,rs,i,o),Xo(Wo.set(.5,.5,0),as,r,rs,i,o),lh.set(0,0),ra.set(1,0),ch.set(1,1);let a=t.ray.intersectTriangle(Go,Hs,Wo,!1,Os);if(a===null&&(Xo(Hs.set(-.5,.5,0),as,r,rs,i,o),ra.set(0,1),a=t.ray.intersectTriangle(Go,Wo,Hs,!1,Os),a===null))return;const l=t.ray.origin.distanceTo(Os);l<t.near||l>t.far||e.push({distance:l,point:Os.clone(),uv:xn.getInterpolation(Os,Go,Hs,Wo,lh,ra,ch,new ut),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}}function Xo(s,t,e,n,i,o){ls.subVectors(s,e).addScalar(.5).multiply(n),i!==void 0?(ks.x=o*ls.x-i*ls.y,ks.y=i*ls.x+o*ls.y):ks.copy(ls),s.copy(t),s.x+=ks.x,s.y+=ks.y,s.applyMatrix4(Dd)}class g_ extends He{constructor(t=null,e=1,n=1,i,o,r,a,l,c=an,h=an,d,u){super(null,r,a,l,c,h,i,o,d,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class hh extends Je{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const cs=new se,dh=new se,Yo=[],uh=new Gi,__=new se,Vs=new bt,Gs=new xo;class Ui extends bt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new hh(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,__)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Gi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,cs),uh.copy(t.boundingBox).applyMatrix4(cs),this.boundingBox.union(uh)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new xo),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,cs),Gs.copy(t.boundingSphere).applyMatrix4(cs),this.boundingSphere.union(Gs)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,o=n.length+1,r=t*o+1;for(let a=0;a<n.length;a++)n[a]=i[r+a]}raycast(t,e){const n=this.matrixWorld,i=this.count;if(Vs.geometry=this.geometry,Vs.material=this.material,Vs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Gs.copy(this.boundingSphere),Gs.applyMatrix4(n),t.ray.intersectsSphere(Gs)!==!1))for(let o=0;o<i;o++){this.getMatrixAt(o,cs),dh.multiplyMatrices(n,cs),Vs.matrixWorld=dh,Vs.raycast(t,Yo);for(let r=0,a=Yo.length;r<a;r++){const l=Yo[r];l.instanceId=o,l.object=this,e.push(l)}Yo.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new hh(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new g_(new Float32Array(i*this.count),i,this.count,Al,Un));const o=this.morphTexture.source.data.data;let r=0;for(let c=0;c<n.length;c++)r+=n[c];const a=this.geometry.morphTargetsRelative?1:1-r,l=i*t;o[l]=a,o.set(n,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}}class Ul extends He{constructor(t,e,n,i,o,r,a,l,c){super(t,e,n,i,o,r,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Nn{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,i=this.getPoint(0),o=0;e.push(0);for(let r=1;r<=t;r++)n=this.getPoint(r/t),o+=n.distanceTo(i),e.push(o),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){const n=this.getLengths();let i=0;const o=n.length;let r;e?r=e:r=t*n[o-1];let a=0,l=o-1,c;for(;a<=l;)if(i=Math.floor(a+(l-a)/2),c=n[i]-r,c<0)a=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===r)return i/(o-1);const h=n[i],u=n[i+1]-h,f=(r-h)/u;return(i+f)/(o-1)}getTangent(t,e){let i=t-1e-4,o=t+1e-4;i<0&&(i=0),o>1&&(o=1);const r=this.getPoint(i),a=this.getPoint(o),l=e||(r.isVector2?new ut:new A);return l.copy(a).sub(r).normalize(),l}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){const n=new A,i=[],o=[],r=[],a=new A,l=new se;for(let f=0;f<=t;f++){const p=f/t;i[f]=this.getTangentAt(p,new A)}o[0]=new A,r[0]=new A;let c=Number.MAX_VALUE;const h=Math.abs(i[0].x),d=Math.abs(i[0].y),u=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),d<=c&&(c=d,n.set(0,1,0)),u<=c&&n.set(0,0,1),a.crossVectors(i[0],n).normalize(),o[0].crossVectors(i[0],a),r[0].crossVectors(i[0],o[0]);for(let f=1;f<=t;f++){if(o[f]=o[f-1].clone(),r[f]=r[f-1].clone(),a.crossVectors(i[f-1],i[f]),a.length()>Number.EPSILON){a.normalize();const p=Math.acos(ze(i[f-1].dot(i[f]),-1,1));o[f].applyMatrix4(l.makeRotationAxis(a,p))}r[f].crossVectors(i[f],o[f])}if(e===!0){let f=Math.acos(ze(o[0].dot(o[t]),-1,1));f/=t,i[0].dot(a.crossVectors(o[0],o[t]))>0&&(f=-f);for(let p=1;p<=t;p++)o[p].applyMatrix4(l.makeRotationAxis(i[p],f*p)),r[p].crossVectors(i[p],o[p])}return{tangents:i,normals:o,binormals:r}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class Nl extends Nn{constructor(t=0,e=0,n=1,i=1,o=0,r=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=o,this.aEndAngle=r,this.aClockwise=a,this.aRotation=l}getPoint(t,e=new ut){const n=e,i=Math.PI*2;let o=this.aEndAngle-this.aStartAngle;const r=Math.abs(o)<Number.EPSILON;for(;o<0;)o+=i;for(;o>i;)o-=i;o<Number.EPSILON&&(r?o=0:o=i),this.aClockwise===!0&&!r&&(o===i?o=-i:o=o-i);const a=this.aStartAngle+t*o;let l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const h=Math.cos(this.aRotation),d=Math.sin(this.aRotation),u=l-this.aX,f=c-this.aY;l=u*h-f*d+this.aX,c=u*d+f*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class x_ extends Nl{constructor(t,e,n,i,o,r){super(t,e,n,n,i,o,r),this.isArcCurve=!0,this.type="ArcCurve"}}function Fl(){let s=0,t=0,e=0,n=0;function i(o,r,a,l){s=o,t=a,e=-3*o+3*r-2*a-l,n=2*o-2*r+a+l}return{initCatmullRom:function(o,r,a,l,c){i(r,a,c*(a-o),c*(l-r))},initNonuniformCatmullRom:function(o,r,a,l,c,h,d){let u=(r-o)/c-(a-o)/(c+h)+(a-r)/h,f=(a-r)/h-(l-r)/(h+d)+(l-a)/d;u*=h,f*=h,i(r,a,u,f)},calc:function(o){const r=o*o,a=r*o;return s+t*o+e*r+n*a}}}const qo=new A,aa=new Fl,la=new Fl,ca=new Fl;class v_ extends Nn{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new A){const n=e,i=this.points,o=i.length,r=(o-(this.closed?0:1))*t;let a=Math.floor(r),l=r-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/o)+1)*o:l===0&&a===o-1&&(a=o-2,l=1);let c,h;this.closed||a>0?c=i[(a-1)%o]:(qo.subVectors(i[0],i[1]).add(i[0]),c=qo);const d=i[a%o],u=i[(a+1)%o];if(this.closed||a+2<o?h=i[(a+2)%o]:(qo.subVectors(i[o-1],i[o-2]).add(i[o-1]),h=qo),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let p=Math.pow(c.distanceToSquared(d),f),_=Math.pow(d.distanceToSquared(u),f),g=Math.pow(u.distanceToSquared(h),f);_<1e-4&&(_=1),p<1e-4&&(p=_),g<1e-4&&(g=_),aa.initNonuniformCatmullRom(c.x,d.x,u.x,h.x,p,_,g),la.initNonuniformCatmullRom(c.y,d.y,u.y,h.y,p,_,g),ca.initNonuniformCatmullRom(c.z,d.z,u.z,h.z,p,_,g)}else this.curveType==="catmullrom"&&(aa.initCatmullRom(c.x,d.x,u.x,h.x,this.tension),la.initCatmullRom(c.y,d.y,u.y,h.y,this.tension),ca.initCatmullRom(c.z,d.z,u.z,h.z,this.tension));return n.set(aa.calc(l),la.calc(l),ca.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new A().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function fh(s,t,e,n,i){const o=(n-t)*.5,r=(i-e)*.5,a=s*s,l=s*a;return(2*e-2*n+o+r)*l+(-3*e+3*n-2*o-r)*a+o*s+e}function y_(s,t){const e=1-s;return e*e*t}function M_(s,t){return 2*(1-s)*s*t}function b_(s,t){return s*s*t}function to(s,t,e,n){return y_(s,t)+M_(s,e)+b_(s,n)}function S_(s,t){const e=1-s;return e*e*e*t}function w_(s,t){const e=1-s;return 3*e*e*s*t}function E_(s,t){return 3*(1-s)*s*s*t}function T_(s,t){return s*s*s*t}function eo(s,t,e,n,i){return S_(s,t)+w_(s,e)+E_(s,n)+T_(s,i)}class Ld extends Nn{constructor(t=new ut,e=new ut,n=new ut,i=new ut){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new ut){const n=e,i=this.v0,o=this.v1,r=this.v2,a=this.v3;return n.set(eo(t,i.x,o.x,r.x,a.x),eo(t,i.y,o.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class A_ extends Nn{constructor(t=new A,e=new A,n=new A,i=new A){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new A){const n=e,i=this.v0,o=this.v1,r=this.v2,a=this.v3;return n.set(eo(t,i.x,o.x,r.x,a.x),eo(t,i.y,o.y,r.y,a.y),eo(t,i.z,o.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Id extends Nn{constructor(t=new ut,e=new ut){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new ut){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new ut){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class C_ extends Nn{constructor(t=new A,e=new A){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new A){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new A){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class zd extends Nn{constructor(t=new ut,e=new ut,n=new ut){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new ut){const n=e,i=this.v0,o=this.v1,r=this.v2;return n.set(to(t,i.x,o.x,r.x),to(t,i.y,o.y,r.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class R_ extends Nn{constructor(t=new A,e=new A,n=new A){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new A){const n=e,i=this.v0,o=this.v1,r=this.v2;return n.set(to(t,i.x,o.x,r.x),to(t,i.y,o.y,r.y),to(t,i.z,o.z,r.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Ud extends Nn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new ut){const n=e,i=this.points,o=(i.length-1)*t,r=Math.floor(o),a=o-r,l=i[r===0?r:r-1],c=i[r],h=i[r>i.length-2?i.length-1:r+1],d=i[r>i.length-3?i.length-1:r+2];return n.set(fh(a,l.x,c.x,h.x,d.x),fh(a,l.y,c.y,h.y,d.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new ut().fromArray(i))}return this}}var ph=Object.freeze({__proto__:null,ArcCurve:x_,CatmullRomCurve3:v_,CubicBezierCurve:Ld,CubicBezierCurve3:A_,EllipseCurve:Nl,LineCurve:Id,LineCurve3:C_,QuadraticBezierCurve:zd,QuadraticBezierCurve3:R_,SplineCurve:Ud});class P_ extends Nn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new ph[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),i=this.getCurveLengths();let o=0;for(;o<i.length;){if(i[o]>=n){const r=i[o]-n,a=this.curves[o],l=a.getLength(),c=l===0?0:1-r/l;return a.getPointAt(c,e)}o++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,i=this.curves.length;n<i;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let i=0,o=this.curves;i<o.length;i++){const r=o[i],a=r.isEllipseCurve?t*2:r.isLineCurve||r.isLineCurve3?1:r.isSplineCurve?t*r.points.length:t,l=r.getPoints(a);for(let c=0;c<l.length;c++){const h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(i.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const i=this.curves[e];t.curves.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(new ph[i.type]().fromJSON(i))}return this}}class D_ extends P_{constructor(t){super(),this.type="Path",this.currentPoint=new ut,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new Id(this.currentPoint.clone(),new ut(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,i){const o=new zd(this.currentPoint.clone(),new ut(t,e),new ut(n,i));return this.curves.push(o),this.currentPoint.set(n,i),this}bezierCurveTo(t,e,n,i,o,r){const a=new Ld(this.currentPoint.clone(),new ut(t,e),new ut(n,i),new ut(o,r));return this.curves.push(a),this.currentPoint.set(o,r),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new Ud(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,i,o,r){const a=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+a,e+l,n,i,o,r),this}absarc(t,e,n,i,o,r){return this.absellipse(t,e,n,n,i,o,r),this}ellipse(t,e,n,i,o,r,a,l){const c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,i,o,r,a,l),this}absellipse(t,e,n,i,o,r,a,l){const c=new Nl(t,e,n,i,o,r,a,l);if(this.curves.length>0){const d=c.getPoint(0);d.equals(this.currentPoint)||this.lineTo(d.x,d.y)}this.curves.push(c);const h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class Bl extends we{constructor(t=[new ut(0,-.5),new ut(.5,0),new ut(0,.5)],e=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:i},e=Math.floor(e),i=ze(i,0,Math.PI*2);const o=[],r=[],a=[],l=[],c=[],h=1/e,d=new A,u=new ut,f=new A,p=new A,_=new A;let g=0,m=0;for(let x=0;x<=t.length-1;x++)switch(x){case 0:g=t[x+1].x-t[x].x,m=t[x+1].y-t[x].y,f.x=m*1,f.y=-g,f.z=m*0,_.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case t.length-1:l.push(_.x,_.y,_.z);break;default:g=t[x+1].x-t[x].x,m=t[x+1].y-t[x].y,f.x=m*1,f.y=-g,f.z=m*0,p.copy(f),f.x+=_.x,f.y+=_.y,f.z+=_.z,f.normalize(),l.push(f.x,f.y,f.z),_.copy(p)}for(let x=0;x<=e;x++){const y=n+x*h*i,v=Math.sin(y),L=Math.cos(y);for(let E=0;E<=t.length-1;E++){d.x=t[E].x*v,d.y=t[E].y,d.z=t[E].x*L,r.push(d.x,d.y,d.z),u.x=x/e,u.y=E/(t.length-1),a.push(u.x,u.y);const T=l[3*E+0]*v,P=l[3*E+1],b=l[3*E+0]*L;c.push(T,P,b)}}for(let x=0;x<e;x++)for(let y=0;y<t.length-1;y++){const v=y+x*t.length,L=v,E=v+t.length,T=v+t.length+1,P=v+1;o.push(L,E,P),o.push(T,P,E)}this.setIndex(o),this.setAttribute("position",new qt(r,3)),this.setAttribute("uv",new qt(a,2)),this.setAttribute("normal",new qt(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Bl(t.points,t.segments,t.phiStart,t.phiLength)}}class Er extends Bl{constructor(t=1,e=1,n=4,i=8){const o=new D_;o.absarc(0,-e/2,t,Math.PI*1.5,0),o.absarc(0,e/2,t,0,Math.PI*.5),super(o.getPoints(n),i),this.type="CapsuleGeometry",this.parameters={radius:t,length:e,capSegments:n,radialSegments:i}}static fromJSON(t){return new Er(t.radius,t.length,t.capSegments,t.radialSegments)}}class no extends we{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);const o=[],r=[],a=[],l=[],c=new A,h=new ut;r.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let d=0,u=3;d<=e;d++,u+=3){const f=n+d/e*i;c.x=t*Math.cos(f),c.y=t*Math.sin(f),r.push(c.x,c.y,c.z),a.push(0,0,1),h.x=(r[u]/t+1)/2,h.y=(r[u+1]/t+1)/2,l.push(h.x,h.y)}for(let d=1;d<=e;d++)o.push(d,d+1,0);this.setIndex(o),this.setAttribute("position",new qt(r,3)),this.setAttribute("normal",new qt(a,3)),this.setAttribute("uv",new qt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new no(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class Ye extends we{constructor(t=1,e=1,n=1,i=32,o=1,r=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:o,openEnded:r,thetaStart:a,thetaLength:l};const c=this;i=Math.floor(i),o=Math.floor(o);const h=[],d=[],u=[],f=[];let p=0;const _=[],g=n/2;let m=0;x(),r===!1&&(t>0&&y(!0),e>0&&y(!1)),this.setIndex(h),this.setAttribute("position",new qt(d,3)),this.setAttribute("normal",new qt(u,3)),this.setAttribute("uv",new qt(f,2));function x(){const v=new A,L=new A;let E=0;const T=(e-t)/n;for(let P=0;P<=o;P++){const b=[],M=P/o,D=M*(e-t)+t;for(let G=0;G<=i;G++){const R=G/i,N=R*l+a,I=Math.sin(N),k=Math.cos(N);L.x=D*I,L.y=-M*n+g,L.z=D*k,d.push(L.x,L.y,L.z),v.set(I,T,k).normalize(),u.push(v.x,v.y,v.z),f.push(R,1-M),b.push(p++)}_.push(b)}for(let P=0;P<i;P++)for(let b=0;b<o;b++){const M=_[b][P],D=_[b+1][P],G=_[b+1][P+1],R=_[b][P+1];(t>0||b!==0)&&(h.push(M,D,R),E+=3),(e>0||b!==o-1)&&(h.push(D,G,R),E+=3)}c.addGroup(m,E,0),m+=E}function y(v){const L=p,E=new ut,T=new A;let P=0;const b=v===!0?t:e,M=v===!0?1:-1;for(let G=1;G<=i;G++)d.push(0,g*M,0),u.push(0,M,0),f.push(.5,.5),p++;const D=p;for(let G=0;G<=i;G++){const N=G/i*l+a,I=Math.cos(N),k=Math.sin(N);T.x=b*k,T.y=g*M,T.z=b*I,d.push(T.x,T.y,T.z),u.push(0,M,0),E.x=I*.5+.5,E.y=k*.5*M+.5,f.push(E.x,E.y),p++}for(let G=0;G<i;G++){const R=L+G,N=D+G;v===!0?h.push(N,N+1,R):h.push(N+1,N,R),P+=3}c.addGroup(m,P,v===!0?1:2),m+=P}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ye(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Hi extends Ye{constructor(t=1,e=1,n=32,i=1,o=!1,r=0,a=Math.PI*2){super(0,t,e,n,i,o,r,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:i,openEnded:o,thetaStart:r,thetaLength:a}}static fromJSON(t){return new Hi(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class vo extends we{constructor(t=[],e=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:i};const o=[],r=[];a(i),c(n),h(),this.setAttribute("position",new qt(o,3)),this.setAttribute("normal",new qt(o.slice(),3)),this.setAttribute("uv",new qt(r,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function a(x){const y=new A,v=new A,L=new A;for(let E=0;E<e.length;E+=3)f(e[E+0],y),f(e[E+1],v),f(e[E+2],L),l(y,v,L,x)}function l(x,y,v,L){const E=L+1,T=[];for(let P=0;P<=E;P++){T[P]=[];const b=x.clone().lerp(v,P/E),M=y.clone().lerp(v,P/E),D=E-P;for(let G=0;G<=D;G++)G===0&&P===E?T[P][G]=b:T[P][G]=b.clone().lerp(M,G/D)}for(let P=0;P<E;P++)for(let b=0;b<2*(E-P)-1;b++){const M=Math.floor(b/2);b%2===0?(u(T[P][M+1]),u(T[P+1][M]),u(T[P][M])):(u(T[P][M+1]),u(T[P+1][M+1]),u(T[P+1][M]))}}function c(x){const y=new A;for(let v=0;v<o.length;v+=3)y.x=o[v+0],y.y=o[v+1],y.z=o[v+2],y.normalize().multiplyScalar(x),o[v+0]=y.x,o[v+1]=y.y,o[v+2]=y.z}function h(){const x=new A;for(let y=0;y<o.length;y+=3){x.x=o[y+0],x.y=o[y+1],x.z=o[y+2];const v=g(x)/2/Math.PI+.5,L=m(x)/Math.PI+.5;r.push(v,1-L)}p(),d()}function d(){for(let x=0;x<r.length;x+=6){const y=r[x+0],v=r[x+2],L=r[x+4],E=Math.max(y,v,L),T=Math.min(y,v,L);E>.9&&T<.1&&(y<.2&&(r[x+0]+=1),v<.2&&(r[x+2]+=1),L<.2&&(r[x+4]+=1))}}function u(x){o.push(x.x,x.y,x.z)}function f(x,y){const v=x*3;y.x=t[v+0],y.y=t[v+1],y.z=t[v+2]}function p(){const x=new A,y=new A,v=new A,L=new A,E=new ut,T=new ut,P=new ut;for(let b=0,M=0;b<o.length;b+=9,M+=6){x.set(o[b+0],o[b+1],o[b+2]),y.set(o[b+3],o[b+4],o[b+5]),v.set(o[b+6],o[b+7],o[b+8]),E.set(r[M+0],r[M+1]),T.set(r[M+2],r[M+3]),P.set(r[M+4],r[M+5]),L.copy(x).add(y).add(v).divideScalar(3);const D=g(L);_(E,M+0,x,D),_(T,M+2,y,D),_(P,M+4,v,D)}}function _(x,y,v,L){L<0&&x.x===1&&(r[y]=x.x-1),v.x===0&&v.z===0&&(r[y]=L/2/Math.PI+.5)}function g(x){return Math.atan2(x.z,-x.x)}function m(x){return Math.atan2(-x.y,Math.sqrt(x.x*x.x+x.z*x.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new vo(t.vertices,t.indices,t.radius,t.details)}}class Ol extends vo{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=1/n,o=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-i,-n,0,-i,n,0,i,-n,0,i,n,-i,-n,0,-i,n,0,i,-n,0,i,n,0,-n,0,-i,n,0,-i,-n,0,i,n,0,i],r=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(o,r,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new Ol(t.radius,t.detail)}}class kl extends vo{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],o=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,o,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new kl(t.radius,t.detail)}}class Hl extends vo{constructor(t=1,e=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],i=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,i,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new Hl(t.radius,t.detail)}}class jn extends we{constructor(t=.5,e=1,n=32,i=1,o=0,r=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:i,thetaStart:o,thetaLength:r},n=Math.max(3,n),i=Math.max(1,i);const a=[],l=[],c=[],h=[];let d=t;const u=(e-t)/i,f=new A,p=new ut;for(let _=0;_<=i;_++){for(let g=0;g<=n;g++){const m=o+g/n*r;f.x=d*Math.cos(m),f.y=d*Math.sin(m),l.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/e+1)/2,p.y=(f.y/e+1)/2,h.push(p.x,p.y)}d+=u}for(let _=0;_<i;_++){const g=_*(n+1);for(let m=0;m<n;m++){const x=m+g,y=x,v=x+n+1,L=x+n+2,E=x+1;a.push(y,v,E),a.push(v,L,E)}}this.setIndex(a),this.setAttribute("position",new qt(l,3)),this.setAttribute("normal",new qt(c,3)),this.setAttribute("uv",new qt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new jn(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class cn extends we{constructor(t=1,e=32,n=16,i=0,o=Math.PI*2,r=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:o,thetaStart:r,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(r+a,Math.PI);let c=0;const h=[],d=new A,u=new A,f=[],p=[],_=[],g=[];for(let m=0;m<=n;m++){const x=[],y=m/n;let v=0;m===0&&r===0?v=.5/e:m===n&&l===Math.PI&&(v=-.5/e);for(let L=0;L<=e;L++){const E=L/e;d.x=-t*Math.cos(i+E*o)*Math.sin(r+y*a),d.y=t*Math.cos(r+y*a),d.z=t*Math.sin(i+E*o)*Math.sin(r+y*a),p.push(d.x,d.y,d.z),u.copy(d).normalize(),_.push(u.x,u.y,u.z),g.push(E+v,1-y),x.push(c++)}h.push(x)}for(let m=0;m<n;m++)for(let x=0;x<e;x++){const y=h[m][x+1],v=h[m][x],L=h[m+1][x],E=h[m+1][x+1];(m!==0||r>0)&&f.push(y,v,E),(m!==n-1||l<Math.PI)&&f.push(v,L,E)}this.setIndex(f),this.setAttribute("position",new qt(p,3)),this.setAttribute("normal",new qt(_,3)),this.setAttribute("uv",new qt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new cn(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Qt extends Ds{static get type(){return"MeshLambertMaterial"}constructor(t){super(),this.isMeshLambertMaterial=!0,this.color=new St(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new St(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ud,this.normalScale=new ut(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new qe,this.combine=Sl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Nd extends Te{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new St(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class L_ extends Nd{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Te.DEFAULT_UP),this.updateMatrix(),this.groundColor=new St(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const ha=new se,mh=new A,gh=new A;class I_{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ut(512,512),this.map=null,this.mapPass=null,this.matrix=new se,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Dl,this._frameExtents=new ut(1,1),this._viewportCount=1,this._viewports=[new ye(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;mh.setFromMatrixPosition(t.matrixWorld),e.position.copy(mh),gh.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(gh),e.updateMatrixWorld(),ha.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(ha),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(ha)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class z_ extends I_{constructor(){super(new Ed(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class U_ extends Nd{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Te.DEFAULT_UP),this.updateMatrix(),this.target=new Te,this.shadow=new z_}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:bl}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=bl);const lt=0,It=1,or=["蓝队","红队"],Ws=[3107839,15881290],z={blueUniform:3106528,blueUniformDark:2181288,blueHelmet:14278374,blueAccent:16054010,blueFlag:3111935,redUniform:15226187,redUniformDark:11549236,redHelmet:4014667,redAccent:16764735,redFlag:16734794,neutralFlag:13620442,skin:16764840,dark:2830134,gunMetal:4672855,gunWood:11037237,white:16777215,black:1382171,concrete:13225684,concreteDark:10988981,roofBlue:4943784,roofRed:12077626,roofWhite:15921902,brick:12998467,warehouseWood:13208146,warehouseWoodDark:11037756,wood:12880458,woodDark:9067054,sandbag:14271629,sandbagDark:12757876,metal:10134961,metalDark:7174019,containerBlue:3896534,containerRed:13589068,containerTeal:3119764,rock:10197909,rockDark:8553341,treeTrunk:8015660,treeLeaf:4169302,treeLeaf2:5814370,yellow:16764735,orange:16747566,red:15091517,blue:3106528,water:4698344,grass:7651922,grassDark:5941314,cloud:16777215,ringNeutral:15265008},N_=[z.blueUniform,z.redUniform],F_=[z.blueUniformDark,z.redUniformDark],B_=[z.blueHelmet,z.redHelmet],O_=[z.blueAccent,z.redAccent],_h=[z.blueFlag,z.redFlag],ui=250,We=10,xh=2,k_=1,H_=2.5,V_=.3,rr=-.62,G_=6,W_=14,vh=160,Xs=90,yh=.42,Ys=1.62,X_=5,Y_=8.2,q_=3,En=4.7,qs=6.4,Z_=7.6,$_=21,Fd=64,Mh=4.5,K_=9,J_=7,j_=6,bh=90,Q_=.6,tx=100,ex=50,nx=250,ix=25,Sh=40,sx=1.35,wh=2.5,ox=1.4,Eh=.6,Bd=55,Od=18,Ks=1.7;function te(s,t,e){return s<t?t:s>e?e:s}function nn(s){return s<0?0:s>1?1:s}function Yt(s,t,e){return s+(t-s)*e}function Ie(s,t,e){const n=nn((e-s)/(t-s));return n*n*(3-2*n)}function Wn(s,t,e){const n=t-s;return Math.abs(n)<=e?t:s+Math.sign(n)*e}function rx(s,t,e){let n=t-s;for(;n>Math.PI;)n-=Math.PI*2;for(;n<-Math.PI;)n+=Math.PI*2;return s+n*nn(e)}function Th(s){let t=s>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function Ft(s,t){return s+Math.random()*(t-s)}class ax{constructor(t){this.canvas=t,window.addEventListener("keydown",i=>{const o=i.target instanceof HTMLElement&&i.target.tagName==="BUTTON";(i.code==="Tab"||i.code==="Space")&&!o&&i.preventDefault(),!i.repeat&&(this.down.add(i.code),this.edges.add(i.code))}),window.addEventListener("keyup",i=>{this.down.delete(i.code)}),window.addEventListener("blur",()=>{this.down.clear(),this.fireDown=!1,this.adsDown=!1}),window.addEventListener("mousemove",i=>{(document.pointerLockElement===this.canvas||this.captureMouse)&&(this.dx+=i.movementX||0,this.dy+=i.movementY||0)});const e=i=>{i.target!==this.canvas&&document.pointerLockElement!==this.canvas||(i.button===0?(this.fireDown=!0,this.firePressed=!0):i.button===2&&(this.adsDown=!0))},n=i=>{i.button===0?this.fireDown=!1:i.button===2&&(this.adsDown=!1)};window.addEventListener("mousedown",e),window.addEventListener("mouseup",n),t.addEventListener("contextmenu",i=>i.preventDefault())}down=new Set;edges=new Set;dx=0;dy=0;fireDown=!1;firePressed=!1;adsDown=!1;captureMouse=!1;pressed(t){return this.edges.has(t)}isDown(t){return this.down.has(t)}endFrame(){this.edges.clear(),this.dx=0,this.dy=0,this.firePressed=!1}reset(){this.down.clear(),this.edges.clear(),this.dx=0,this.dy=0,this.fireDown=!1,this.firePressed=!1,this.adsDown=!1}}class lx{constructor(t){this.canvas=t,this.noLock=new URLSearchParams(location.search).has("nolock"),this.renderer=new f_({canvas:t,antialias:!0,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=td,this.renderer.outputColorSpace=$e,this.renderer.toneMapping=ed,this.renderer.toneMappingExposure=1.06,this.scene=new p_,this.scene.background=new St(10143464),this.scene.fog=new Il(13295600,140,430),this.camera=new _n(Fd,16/9,.08,1400),this.camera.rotation.order="YXZ",this.scene.add(this.camera),this.hemi=new L_(16182488,6452037,1.25),this.scene.add(this.hemi),this.sun=new U_(16768944,2.55),this.sun.castShadow=!0,this.sun.shadow.mapSize.set(2048,2048);const e=this.sun.shadow.camera;e.near=1,e.far=170,e.left=-50,e.right=50,e.top=50,e.bottom=-50,this.sun.shadow.bias=-6e-4,this.sun.shadow.normalBias=.05,this.scene.add(this.sun),this.scene.add(this.sun.target),this.input=new ax(t),document.addEventListener("pointerlockchange",()=>{const n=document.pointerLockElement===t;this.pointerLocked=n,n?(this.lockFailCount=0,window.clearTimeout(this.lockTimer),this.wasLocked=!0):this.wasLocked&&(this.wasLocked=!1,this.onUnlock?.())}),document.addEventListener("pointerlockerror",()=>{this.lockFailCount++,(this.noLock||this.lockFailCount>=2)&&(this.fallbackAim=!0)}),window.addEventListener("resize",()=>this.resize()),this.resize(),t.addEventListener("mousedown",n=>{n.button===0&&!this.aimReady&&!this.noLock&&this.requestLock()})}renderer;scene;camera;sun;hemi;input;pointerLocked=!1;fallbackAim=!1;noLock;lockFailCount=0;lockTimer=0;wasLocked=!1;onUnlock=null;get aimReady(){return this.pointerLocked||this.fallbackAim||this.noLock}resize(){const t=window.innerWidth,e=window.innerHeight;this.camera.aspect=t/Math.max(1,e),this.camera.updateProjectionMatrix(),this.renderer.setSize(t,e,!1),this.canvas.style.width="100vw",this.canvas.style.height="100vh"}requestLock(){if(this.noLock){this.fallbackAim=!0;return}if(!this.pointerLocked){try{const t=this.canvas.requestPointerLock();t&&typeof t.then=="function"&&t.catch(()=>{this.lockFailCount++,this.lockFailCount>=2&&(this.fallbackAim=!0)})}catch{this.lockFailCount++,this.lockFailCount>=2&&(this.fallbackAim=!0)}window.clearTimeout(this.lockTimer),this.lockTimer=window.setTimeout(()=>{this.pointerLocked||(this.lockFailCount++,this.lockFailCount>=1&&(this.fallbackAim=!0))},650)}}exitLock(){document.pointerLockElement===this.canvas&&document.exitPointerLock()}updateShadow(t){this.sun.position.set(t.x+38,t.y+62,t.z+30),this.sun.target.position.set(t.x,t.y,t.z),this.sun.target.updateMatrixWorld()}start(t){let e=performance.now();const n=i=>{const o=Math.min(.05,Math.max(1e-4,(i-e)/1e3));e=i,t(o,i/1e3),this.renderer.render(this.scene,this.camera),requestAnimationFrame(n)};requestAnimationFrame(n)}}const Ah=new A,Fi={topY:6,flatR:10.2,midY:3.85,midIn:13.4,midOut:19.6,lowY:1.95,lowIn:22.8,lowOut:28.8,slopeR:36},Pn={x:0,z:4.6,baseY:Fi.topY,height:28,antenna:4.4},xe=[{id:"A",name:"A 检查站",desc:"西线检查站",x:-112,y:.5,z:-6},{id:"B",name:"B 北林",desc:"北线松林",x:-18,y:.8,z:-86},{id:"C",name:"C 铁塔山",desc:"信号铁塔山",x:0,y:Fi.topY,z:0},{id:"D",name:"D 加油站",desc:"东线加油站",x:116,y:.5,z:8}],mr=xe.length,gr=xe.length+1,kd=[1,0,0,-1],Vl=[0,1,2,3],gi={W:{x:-192,z:-4},E:{x:192,z:6}},ci={x:26,z:92},Xe=[[-212,-2],[-206,-40],[-184,-76],[-170,-104],[-138,-100],[-112,-136],[-56,-126],[-28,-150],[28,-148],[58,-126],[112,-136],[138,-100],[170,-104],[184,-76],[206,-40],[212,-4],[202,48],[184,86],[150,106],[126,94],[96,128],[52,134],[18,150],[-18,148],[-52,134],[-96,126],[-128,96],[-150,108],[-184,84],[-204,46]],Gl={minX:-232,maxX:232,minZ:-150,maxZ:150};function Wl(s,t){let e=!1;const n=Xe.length;for(let i=0,o=n-1;i<n;o=i++){const r=Xe[i][0],a=Xe[i][1],l=Xe[o][0],c=Xe[o][1];a>t!=c>t&&s<(l-r)*(t-a)/(c-a)+r&&(e=!e)}return e}function Xl(s,t){let e=1/0,n={x:0,z:0,d:1/0,nx:0,nz:1};const i=Xe.length;for(let o=0;o<i;o++){const r=Xe[o],a=Xe[(o+1)%i],l=a[0]-r[0],c=a[1]-r[1],h=l*l+c*c||1,d=te(((s-r[0])*l+(t-r[1])*c)/h,0,1),u=r[0]+l*d,f=r[1]+c*d,p=Math.hypot(s-u,t-f);if(p<e){e=p;let _=-c,g=l;const m=Math.hypot(_,g)||1;_/=m,g/=m,Wl(u+_*.6,f+g*.6)||(_=-_,g=-g),n={x:u,z:f,d:p,nx:_,nz:g}}}return n}function Hd(s,t){const e=Xl(s,t);return Wl(s,t)?-e.d:e.d}function qn(s,t,e=0){return Wl(s,t)&&Xl(s,t).d>=e}function Yl(s,t,e=.6){if(qn(s,t,e))return{x:s,z:t,moved:!1};const n=Xl(s,t);return{x:n.x+n.nx*e,z:n.z+n.nz*e,moved:!0}}function cx(){let s=0;for(let t=0;t<Xe.length;t++){const e=Xe[t],n=Xe[(t+1)%Xe.length];s+=e[0]*n[1]-n[0]*e[1]}return Math.abs(s)/2}const ll={x0:62,x1:198};function Ae(s){const t=Math.abs(s);return t<ll.x0||t>ll.x1+4?9999:42+4*(1-Math.cos((t-64)*.055))}const da={bedY:-1.7,carveIn:1.5,carveOut:5.4},ho=[{x:-124,halfW:4.2,bedY:-.7},{x:124,halfW:4.2,bedY:-.7}],Ni=[{name:"西关石桥",x:-156,z:Ae(-156),halfW:4.8,halfL:6.5,ramp:3.2,deckY:.9},{name:"西溪石桥",x:-84,z:Ae(-84),halfW:4.8,halfL:6.5,ramp:3.2,deckY:.9},{name:"东溪石桥",x:84,z:Ae(84),halfW:4.8,halfL:6.5,ramp:3.2,deckY:.9},{name:"东关石桥",x:156,z:Ae(156),halfW:4.8,halfL:6.5,ramp:3.2,deckY:.9}],hx=.5;function bs(s,t){let e=null;for(const n of Ni){if(Math.abs(s-n.x)>n.halfW)continue;const i=Math.abs(t-n.z);if(i<=n.halfL)return Math.max(e??-1/0,n.deckY);if(i<=n.halfL+n.ramp){const o=(i-n.halfL)/n.ramp,r=Yt(n.deckY,hx,o);e=Math.max(e??-1/0,r)}}return e}const Tr=[{x:-48,z:-24,h:2.2,r:8},{x:48,z:-24,h:2.2,r:8},{x:-52,z:26,h:2,r:7},{x:52,z:26,h:2,r:7},{x:-66,z:102,h:2.6,r:10},{x:66,z:102,h:2.6,r:10},{x:-36,z:-108,h:2.4,r:9},{x:36,z:-108,h:2.4,r:9},{x:-158,z:-84,h:2.4,r:9},{x:158,z:-84,h:2.4,r:9}];function dx(s){return s.map(([t,e])=>[-t,e])}const Vd=[[[-176,-54],[-152,-64],[-128,-70],[-106,-62]],[[-166,74],[-144,66],[-122,74]],[[-66,-28],[-48,-34],[-32,-30]],[[-64,58],[-46,62],[-30,56]]],uo=Vd.flatMap(s=>[{pts:s,halfW:1.35,depth:.85,bank:2.2},{pts:dx(s),halfW:1.35,depth:.85,bank:2.2}]);function ql(s,t,e,n,i,o){const r=i-e,a=o-n,l=r*r+a*a,c=l>1e-9?te(((s-e)*r+(t-n)*a)/l,0,1):0;return Math.hypot(s-(e+r*c),t-(n+a*c))}function Js(s,t){let e=0;for(const n of uo)for(let i=0;i<n.pts.length-1;i++){const o=ql(s,t,n.pts[i][0],n.pts[i][1],n.pts[i+1][0],n.pts[i+1][1]),r=1-Ie(n.halfW,n.halfW+n.bank,o);r>e&&(e=r)}return e}const ux=[{x:-192,z:-4,y:.5,r0:15,r1:26},{x:192,z:6,y:.5,r0:15,r1:26},{x:-112,z:-6,y:.5,r0:16,r1:27},{x:116,z:8,y:.5,r0:16,r1:27},{x:-18,z:-86,y:.8,r0:12,r1:24},{x:ci.x,z:ci.z,y:.5,r0:11,r1:20}],Gd=[{name:"w_ridge_n",pts:[[-94,-40],[-80,-26],[-68,-12],[-64,-4],[-66,2]],h:8.2,halfW:9.5},{name:"w_ridge_s",pts:[[-54,28],[-42,22],[-34,14]],h:5.8,halfW:8},{name:"e_ridge_n",pts:[[94,-38],[80,-24],[70,-12],[68,-4],[70,4]],h:7.8,halfW:9},{name:"e_ridge_s",pts:[[58,28],[48,22],[42,14]],h:5.5,halfW:7.5},{name:"b_bank_n",pts:[[-72,-114],[-52,-105],[-34,-113],[-14,-121]],h:3.1,halfW:7},{name:"b_ridge_w",pts:[[-38,-45],[-22,-50],[-9,-49]],h:3.6,halfW:7},{name:"b_ridge_e",pts:[[9,-48],[24,-51],[40,-44]],h:3.6,halfW:7}],Zl=[{name:"w_hollow",pts:[[-98,18],[-78,16],[-61,12],[-47,7]],depth:1.45,halfW:4.8,slow:.82},{name:"e_hollow",pts:[[96,28],[76,23],[59,16],[49,10]],depth:1.2,halfW:5.2,slow:.86},{name:"log_road",pts:[[-78,-94],[-56,-84],[-32,-95],[-4,-101],[24,-91],[48,-78]],depth:1.55,halfW:4.4,slow:.8,keepFlags:!0}];function $l(s,t,e){let n=1/0;for(let i=0;i<e.length-1;i++){const o=ql(s,t,e[i][0],e[i][1],e[i+1][0],e[i+1][1]);o<n&&(n=o)}return n}function fx(s,t){let e=0;for(const n of Zl){if(n.keepFlags){let r=!1;for(const a of xe)Math.hypot(s-a.x,t-a.z)<14&&(r=!0);if(r)continue}const i=$l(s,t,n.pts),o=1-Ie(n.halfW*.35,n.halfW,i);o>0&&(e=Math.max(e,n.depth*o))}return e}function px(s,t){let e=1;for(const n of Zl){const i=$l(s,t,n.pts),o=1-Ie(n.halfW*.35,n.halfW,i);o>.15&&(e=Math.min(e,Yt(1,n.slow,o)))}return e}const mx={west:{entry:[-112,18],bridge:[-84,44],exit:[-8,48]},east:{entry:[116,30],bridge:[84,44],exit:[10,48]}};function gx(s){const t=Fi;return s<=t.flatR?t.topY:s<=t.midIn?Yt(t.topY,t.midY,(s-t.flatR)/(t.midIn-t.flatR)):s<=t.midOut?t.midY:s<=t.lowIn?Yt(t.midY,t.lowY,(s-t.midOut)/(t.lowIn-t.midOut)):s<=t.lowOut?t.lowY:Yt(t.lowY,.5,(s-t.lowOut)/(t.slopeR-t.lowOut))}function Mt(s,t){let e=.38+.22*Math.sin(Math.abs(s)*.05+.4)*Math.cos(t*.06-.3)+.14*Math.sin((s+t)*.043+1.1);const n=Math.hypot(s-xe[1].x,t-xe[1].z);n<48&&(e+=1.35*(1-Ie(10,48,n)));for(const c of ux){const h=Math.hypot(s-c.x,t-c.z);h<c.r1&&(e=Yt(e,c.y,1-Ie(c.r0,c.r1,h)))}for(const c of Tr){const h=Math.hypot(s-c.x,t-c.z);h<c.r&&(e+=c.h*(1-Ie(0,c.r,h)))}const i=Math.hypot(s,t*.96);if(i<Fi.slopeR+8){let c=i;if(i>13.5){const d=Math.atan2(t,s);c=i*(1+.105*Math.sin(3*d+.7)+.055*Math.sin(2*d-.4))}const h=1-Ie(Fi.slopeR+1,Fi.slopeR+7,i);e=Yt(e,gx(c),h)}for(const c of Gd){const h=$l(s,t,c.pts);if(h>=c.halfW)continue;const d=1-Ie(c.halfW*.3,c.halfW,h);d>0&&(e=Math.max(e,Yt(e,c.h,d)))}const o=fx(s,t);o>0&&(e-=o);const r=Ae(s);if(r<9e3){const c=Math.abs(t-r),h=1-Ie(da.carveIn,da.carveOut,c);if(h>0){let d=da.bedY;for(const u of ho){const f=Math.abs(s-u.x);f<u.halfW+1.5&&(d=Yt(d,u.bedY,1-Ie(u.halfW*.55,u.halfW+1.5,f)))}e=Yt(e,d,h)}}const a=Js(s,t);a>0&&(e-=.85*a);const l=Hd(s,t);if(l>0){const c=Ie(0,36,l),h=Math.atan2(t,s);e+=c*(18+4*Math.sin(s*.05+t*.04)+3*Math.sin(h*4+1.2))}return Math.max(e,-.52)}function io(s,t){const e=Mt(s,t),n=bs(s,t);return n===null?e:Math.max(e,n)}const fo=[{width:7.2,pts:[[-198,-4],[-176,-4],[-146,-6],[-112,-6],[-78,-2],[-42,1],[0,0],[42,2],[80,5],[116,8],[150,8],[176,6],[204,6]]},{width:5,pts:[[-190,-16],[-170,-30],[-140,-44],[-112,-36],[-80,-54],[-48,-72],[-18,-80],[12,-74],[44,-68],[76,-54],[100,-36],[116,-16],[150,-10],[190,-8]]},{width:5,pts:[[-18,-86],[-12,-66],[-6,-46],[0,-24],[0,0]]},{width:5.2,pts:[[0,0],[4,22],[10,44],[18,64],[26,86]]},{width:4.4,pts:[[-190,8],[-174,26],[-160,34],[-156,46],[-144,60],[-120,74],[-96,84],[-56,78],[4,84],[26,90],[48,88],[62,76],[96,84],[120,74],[144,60],[156,46],[160,34],[174,26],[190,20]]},{width:4,pts:[[-112,8],[-104,24],[-94,36],[-84,46],[-78,58],[-64,72],[-40,78],[4,84]]},{width:4,pts:[[116,26],[106,38],[94,46],[84,52],[78,64],[62,74],[48,88],[26,90]]},{width:4.2,pts:[[-190,-14],[-174,-44],[-140,-86],[-98,-108],[-52,-120],[-18,-124],[16,-124],[58,-118],[102,-96],[140,-70],[174,-40],[190,-6]]},{width:3,pts:[[-108,30],[-118,38],[-124,46],[-124,56],[-120,72]]},{width:3,pts:[[124,30],[124,40],[124,50],[120,74]]}];function Ar(s,t){const e=[],n=o=>s[te(o,0,s.length-1)];for(let o=0;o<s.length-1;o++){const r=n(o-1),a=n(o),l=n(o+1),c=n(o+2),h=Math.hypot(l[0]-a[0],l[1]-a[1]),d=Math.max(2,Math.ceil(h/t));for(let u=0;u<d;u++){const f=u/d,p=f*f,_=p*f,g=.5*(2*a[0]+(-r[0]+l[0])*f+(2*r[0]-5*a[0]+4*l[0]-c[0])*p+(-r[0]+3*a[0]-3*l[0]+c[0])*_),m=.5*(2*a[1]+(-r[1]+l[1])*f+(2*r[1]-5*a[1]+4*l[1]-c[1])*p+(-r[1]+3*a[1]-3*l[1]+c[1])*_);e.push({x:g,z:m})}}const i=s[s.length-1];return e.push({x:i[0],z:i[1]}),e}const _x=fo.map(s=>({pts:Ar(s.pts,2.4),width:s.width}));function Ch(s,t){let e=1/0;for(const n of _x){const i=n.pts;for(let o=0;o<i.length-1;o++){const r=ql(s,t,i[o].x,i[o].z,i[o+1].x,i[o+1].z);r<e&&(e=r)}}return e}const Wd=[["A",-112,-6],["B",-18,-86],["C",0,0],["D",116,8],["W_base",-192,-4],["W_gate",-176,-4],["W_n",-190,-16],["W_s",-190,8],["E_base",192,6],["E_gate",176,6],["E_n",190,-7],["E_s",190,19],["A_w",-146,-6],["A_gate_w",-126,-6],["A_gate_e",-98,-6],["C_w_foot",-42,0],["C_w_low",-27,0],["C_w_mid",-17,0],["C_e_mid",17,0],["C_e_low",27,0],["C_e_foot",42,3],["D_gate_w",100,8],["D_gate_e",132,8],["D_e",150,8],["A_n",-112,-24],["A_s",-112,10],["D_n",116,-10],["D_s",116,28],["C_n_foot",0,-42],["C_n_low",0,-27],["C_n_mid",0,-17],["C_s_mid",0,17],["C_s_low",0,27],["C_s_foot",0,42],["C_s_road",10,64],["mt_nw",-12,-12],["mt_ne",12,-12],["mt_sw",-12,12],["mt_se",12,12],["B_s",-18,-64],["B_w",-44,-84],["B_e",6,-86],["B_n",-18,-108],["B_nw",-46,-106],["B_ne",10,-110],["B_sw",-44,-66],["B_se",8,-64],["nw_a",-112,-36],["nw_b",-74,-58],["ne_b",52,-70],["ne_a",88,-40],["on_w1",-174,-44],["on_w2",-140,-86],["on_w3",-98,-108],["on_w4",-52,-120],["on_0",-18,-124],["on_e4",16,-124],["on_e3",58,-118],["on_e2",102,-96],["on_e1",174,-40],["w_ridge",-72,-34],["e_ridge",72,-34],["w_b1_n",-92,32],["w_b1",-84,Ae(-84)],["w_b1_s",-78,58],["e_b1_n",92,32],["e_b1",84,Ae(84)],["e_b1_s",78,58],["w_b0_n",-160,32],["w_b0",-156,Ae(-156)],["w_b0_s",-144,60],["e_b0_n",160,32],["e_b0",156,Ae(156)],["e_b0_s",144,60],["w_base_s",-174,26],["e_base_s",174,26],["s_w1",-56,76],["s_w3",-96,84],["s_w4",-120,74],["s_e1",62,76],["s_e3",96,84],["s_e4",120,74],["s_farm_w",4,84],["s_farm",26,82],["s_farm_e",48,88],["ford_w_n",-124,40],["ford_w",-124,Ae(-124)],["ford_w_s",-124,60],["ford_e_n",124,40],["ford_e",124,Ae(124)],["ford_e_s",124,60],["m38_nw",-38,-44],["m38_ne",38,-44],["m38_sw",-38,44],["m38_se",38,44],["w_gap",-62,17],["w_gap2",-54,9],["w_mid",-78,30],["w_exit",-88,-8],["w_bend",-86,26],["e_gap",62,17],["e_gap2",54,9],["e_mid",78,30],["e_exit",88,6],["e_bend",86,26],["log_w",-58,-84],["log_0",-32,-95],["log_e",-4,-101],["log_e2",24,-91],["log_out",48,-78],["b_rg_w",-22,-45],["b_rg_e",24,-45],["w_hol_0",-78,16],["w_hol_1",-61,12],["w_hol_2",-47,7],["e_hol_0",76,23],["e_hol_1",59,16],["e_hol_2",49,10],["flank_w",-16,50],["flank_mid",0,56],["flank_e",16,50],["van_w",-146,-28],["van_e",146,-24],["B_gate",-20,-68]],xx=[["W_base","W_gate"],["W_gate","A_w"],["A_w","A_gate_w"],["A_gate_w","A"],["A","A_gate_e"],["C_w_foot","C_w_low"],["C_w_low","C_w_mid"],["C_w_mid","C"],["C","C_e_mid"],["C_e_mid","C_e_low"],["C_e_low","C_e_foot"],["D_gate_w","D"],["D","D_gate_e"],["D_gate_e","D_e"],["D_e","E_gate"],["E_gate","E_base"],["W_base","W_n"],["W_base","W_s"],["W_n","W_gate"],["W_s","W_gate"],["E_base","E_n"],["E_base","E_s"],["E_n","E_gate"],["E_s","E_gate"],["A","A_n"],["A","A_s"],["A_n","A_gate_w"],["A_n","w_ridge"],["A_n","nw_a"],["A_s","w_b1_n"],["D","D_n"],["D","D_s"],["D_n","D_gate_e"],["D_n","e_ridge"],["D_n","ne_a"],["D_s","e_b1_n"],["w_ridge","nw_b"],["w_ridge","C_w_foot"],["w_ridge","m38_nw"],["e_ridge","ne_b"],["e_ridge","C_e_foot"],["e_ridge","m38_ne"],["m38_nw","C_n_foot"],["m38_nw","B_sw"],["m38_ne","C_n_foot"],["m38_ne","B_se"],["m38_sw","C_s_foot"],["m38_se","C_s_foot"],["m38_sw","s_w1"],["m38_se","s_e1"],["C","C_n_mid"],["C","C_s_mid"],["C_w_mid","mt_nw"],["mt_nw","C_n_mid"],["C_n_mid","mt_ne"],["mt_ne","C_e_mid"],["C_e_mid","mt_se"],["mt_se","C_s_mid"],["C_s_mid","mt_sw"],["mt_sw","C_w_mid"],["C_n_mid","C_n_low"],["C_n_low","C_n_foot"],["C_s_mid","C_s_low"],["C_s_low","C_s_foot"],["C_s_foot","C_s_road"],["C_s_road","s_farm"],["C_n_foot","B_s"],["B","B_s"],["B","B_w"],["B","B_e"],["B","B_n"],["B_w","B_sw"],["B_w","B_nw"],["B_e","B_se"],["B_e","B_ne"],["B_n","B_nw"],["B_n","B_ne"],["B_sw","nw_b"],["B_se","ne_b"],["B_nw","on_w3"],["B_ne","on_e3"],["B_sw","w_ridge"],["B_se","e_ridge"],["nw_a","nw_b"],["ne_a","ne_b"],["W_n","on_w1"],["on_w1","on_w2"],["on_w2","on_w3"],["on_w3","on_w4"],["on_w4","on_0"],["on_0","on_e4"],["on_e4","on_e3"],["on_e3","on_e2"],["on_e2","on_e1"],["on_e1","E_n"],["W_s","w_base_s"],["w_base_s","w_b0_n"],["w_b0_n","w_b0"],["w_b0","w_b0_s"],["w_b0_s","s_w4"],["s_w4","s_w3"],["s_w3","s_w1"],["s_w1","s_farm_w"],["s_farm_w","s_farm"],["s_farm","s_farm_e"],["s_farm_e","s_e1"],["s_e1","s_e3"],["s_e3","s_e4"],["s_e4","e_b0_s"],["e_b0_s","e_b0"],["e_b0","e_b0_n"],["e_b0_n","e_base_s"],["e_base_s","E_s"],["w_b1_n","w_b1"],["w_b1","w_b1_s"],["w_b1_n","w_b0_n"],["w_b1_s","s_w1"],["e_b1_n","e_b1"],["e_b1","e_b1_s"],["e_b1_n","e_b0_n"],["e_b1_s","s_e1"],["ford_w_n","ford_w"],["ford_w","ford_w_s"],["ford_w_n","w_b1_n"],["ford_w_n","w_b0_n"],["ford_w_s","s_w4"],["ford_e_n","ford_e"],["ford_e","ford_e_s"],["ford_e_n","e_b1_n"],["ford_e_n","e_b0_n"],["ford_e_s","s_e4"],["A_gate_e","w_exit"],["w_exit","w_bend"],["w_bend","w_mid"],["w_mid","w_gap"],["w_gap","w_gap2"],["w_gap2","C_w_foot"],["C_e_foot","e_gap2"],["e_gap2","e_gap"],["e_gap","e_mid"],["e_mid","e_bend"],["e_bend","e_exit"],["e_exit","D_gate_w"],["A_s","w_hol_0"],["w_hol_0","w_hol_1"],["w_hol_1","w_hol_2"],["w_hol_2","C_w_foot"],["D_s","e_hol_0"],["e_hol_0","e_hol_1"],["e_hol_1","e_hol_2"],["e_hol_2","C_e_foot"],["B_sw","log_w"],["log_w","log_0"],["log_0","log_e"],["log_e","log_e2"],["log_e2","log_out"],["log_out","ne_b"],["log_w","B_w"],["log_0","B_s"],["log_e","B_s"],["B_s","b_rg_w"],["b_rg_w","C_n_foot"],["b_rg_w","m38_nw"],["B_s","b_rg_e"],["b_rg_e","C_n_foot"],["b_rg_e","ne_b"],["s_w1","flank_w"],["flank_w","C_s_foot"],["C_s_foot","flank_mid"],["flank_mid","flank_e"],["flank_e","s_e1"],["flank_mid","s_farm_w"],["C_s_foot","C_s_low"],["van_w","A_n"],["van_w","A_w"],["van_w","w_ridge"],["van_e","D_n"],["van_e","ne_a"],["van_e","E_n"],["B_gate","B"],["B_gate","B_s"],["B_gate","B_w"],["B_gate","B_e"],["B_gate","B_se"]],be=Wd.map(([,s,t])=>[s,t]),po={};Wd.forEach(([s],t)=>{po[s]=t});const gs=xx.map(([s,t])=>{const e=po[s],n=po[t];if(e===void 0||n===void 0)throw new Error(`nav edge label missing: ${s}-${t}`);return[e,n]}),Xd=be.map(([s,t])=>({x:s,z:t})),gn=be.length;let cl=null;function Kl(s,t){return s<t?`${s}:${t}`:`${t}:${s}`}function vx(s){cl=s}function Rh(s){for(const[t,e]of Object.entries(po))if(e===s)return t;return String(s)}function Yd(s,t){let e=0,n=1/0;for(let i=0;i<gn;i++){const o=(be[i][0]-s)**2+(be[i][1]-t)**2;o<n&&(n=o,e=i)}return e}function so(s,t,e){if(s===t)return[s];if(s<0||t<0||s>=gn||t>=gn)return null;const n=Array.from({length:gn},()=>[]);for(let h=0;h<gs.length;h++){if(cl&&!cl[h])continue;const[d,u]=gs[h];if(e&&e.has(Kl(d,u)))continue;const f=Math.hypot(be[d][0]-be[u][0],be[d][1]-be[u][1]);n[d].push({a:d,b:u,c:f,i:h}),n[u].push({a:u,b:d,c:f,i:h})}const i=new Array(gn).fill(1/0),o=new Array(gn).fill(-1),r=new Array(gn).fill(!1);i[s]=0;for(let h=0;h<gn;h++){let d=-1,u=1/0;for(let f=0;f<gn;f++)!r[f]&&i[f]<u&&(u=i[f],d=f);if(d<0||d===t)break;r[d]=!0;for(const f of n[d]){const p=i[d]+f.c;p<i[f.b]&&(i[f.b]=p,o[f.b]=d)}}if(!isFinite(i[t]))return null;const a=[];let l=t,c=0;for(;l!==-1&&c++<gn+2&&(a.push(l),l!==s);)l=o[l];return a[a.length-1]!==s?null:(a.reverse(),a)}function Ph(s,t,e,n){const i=Array.from({length:gn},(a,l)=>l).sort((a,l)=>(be[a][0]-s)**2+(be[a][1]-t)**2-((be[l][0]-s)**2+(be[l][1]-t)**2));for(let a=0;a<Math.min(14,i.length);a++){const l=i[a];if(l!==e&&so(l,e,n))return l}let o=-1,r=1/0;for(let a=0;a<gn;a++){if(a===e||!so(a,e,n))continue;const c=Math.hypot(be[a][0]-s,be[a][1]-t);c<r&&(r=c,o=a)}return o<0&&Math.hypot(be[e][0]-s,be[e][1]-t)<6?e:o}const fn=s=>s.map(t=>po[t]),Jl=[[fn(["A_n","nw_a","W_n"]),fn(["A_gate_e","A_gate_w","C_w_foot"]),fn(["A_s","w_b1_n","w_ridge"])],[fn(["B_gate","B_n","B_nw","B_ne","on_0"]),fn(["B_gate","B_s","B_w","B_e"]),fn(["B_gate","B_sw","nw_b","B_se","ne_b"])],[fn(["C_n_low","C_n_mid"]),fn(["C_w_foot","C_w_mid","C_e_foot","C_e_mid"]),fn(["flank_w","flank_mid","flank_e","s_farm"])],[fn(["D_n","ne_a","E_n"]),fn(["D_gate_w","D_gate_e","C_e_foot"]),fn(["D_s","e_b1_n","e_ridge"])]];Jl.map(s=>[...new Set(s.flat())]);function jl(s,t,e,n,i){const o=Vl[e];if(o===void 0)return[];const r=c=>c.map(h=>({x:be[h][0],z:be[h][1]}));if(n!==void 0&&n!==o){const c=Ph(s,t,n,i);if(c<0)return[];const h=so(c,n,i);if(!h)return[];const d=h.indexOf(o);if(d>=0)return r(h.slice(0,d+1));const u=so(n,o,i);return u?r(h.concat(u.slice(1))):[]}const a=Ph(s,t,o,i);if(a<0)return[];const l=so(a,o,i);return l?r(l):[]}function Ql(s,t){const e=s.index?s.toNonIndexed():s,n=e.attributes.position,i=e.attributes.normal,o=new Float32Array(n.count*3),r=new Float32Array(i.count*3);for(let a=0;a<n.count;a++)o[a*3]=n.getX(a)*1,o[a*3+1]=n.getY(a)*1,o[a*3+2]=n.getZ(a)*1,r[a*3]=i.getX(a),r[a*3+1]=i.getY(a),r[a*3+2]=i.getZ(a);return{pos:o,nor:r}}const Ai=Ql(new vn(1,1,1)),Zo=Ql(new Ye(.5,.5,1,8)),yx=Ql(new Hi(.5,1,7)),$o=new St;class Mx{pos=[];nor=[];col=[];tris=0;addTRS(t,e,n,i,o,r,a,l,c=0){$o.setHex(l);const h=$o.r,d=$o.g,u=$o.b,f=Math.cos(c),p=Math.sin(c);for(let _=0;_<t.pos.length;_+=3){const g=t.pos[_]*o,m=t.pos[_+1]*r,x=t.pos[_+2]*a,y=g*f+x*p,v=-g*p+x*f;this.pos.push(e+y,n+m,i+v);const L=t.nor[_]*o,E=t.nor[_+1]*r,T=t.nor[_+2]*a,P=L*f+T*p,b=-L*p+T*f,M=Math.hypot(P,E,b)||1;this.nor.push(P/M,E/M,b/M),this.col.push(h,d,u),this.tris++}this.tris-=0}build(){const t=new we;t.setAttribute("position",new qt(this.pos,3)),t.setAttribute("normal",new qt(this.nor,3)),t.setAttribute("color",new qt(this.col,3)),t.computeBoundingSphere(),this.tris=this.pos.length/9;const e=new Qt({vertexColors:!0,flatShading:!0}),n=new bt(t,e);return n.castShadow=!0,n.receiveShadow=!0,n}}function bx(s,t,e,n){let i=0,o=n,r=-1,a=0;const l=[s.x,s.y,s.z],c=[t.x,t.y,t.z],h=[e.minX,e.minY,e.minZ],d=[e.maxX,e.maxY,e.maxZ];for(let f=0;f<3;f++){if(Math.abs(c[f])<1e-8){if(l[f]<h[f]||l[f]>d[f])return null;continue}let p=(h[f]-l[f])/c[f],_=(d[f]-l[f])/c[f],g=-1;if(p>_){const m=p;p=_,_=m,g=1}if(p>i&&(i=p,r=f,a=g),_<o&&(o=_),i>o)return null}if(r<0||i>=n||i<0)return null;const u=[0,0,0];return u[r]=a,{t:i,nx:u[0],ny:u[1],nz:u[2]}}function Sx(s,t,e,n){const i=s.x-e.x,o=s.z-e.z,r=t.x*t.x+t.z*t.z,a=2*(i*t.x+o*t.z),l=i*i+o*o-e.r*e.r;if(r>1e-9){const c=a*a-4*r*l;if(c>=0){const h=Math.sqrt(c);for(const d of[(-a-h)/(2*r),(-a+h)/(2*r)]){if(d<.001||d>=n)continue;const u=s.y+t.y*d;if(u<e.minY||u>e.maxY)continue;const f=i+t.x*d,p=o+t.z*d,_=Math.hypot(f,p)||1;return{t:d,nx:f/_,ny:0,nz:p/_}}}}if(Math.abs(t.y)>1e-6){const c=(e.maxY-s.y)/t.y;if(c>.001&&c<n){const h=s.x+t.x*c-e.x,d=s.z+t.z*c-e.z;if(h*h+d*d<=e.r*e.r)return{t:c,nx:0,ny:1,nz:0}}}return null}function hl(s,t,e,n){return e.kind==="box"?bx(s,t,e,n):Sx(s,t,e,n)}function wx(s,t,e){let i=0,o=s.y-Mt(s.x,s.z);if(o<=0)return null;for(let r=.75;r<=e+.75;r+=.75){const a=Math.min(r,e),l=s.x+t.x*a,c=s.y+t.y*a,h=s.z+t.z*a,d=c-Mt(l,h);if(d<=0){const u=o/(o-d||1),f=i+(a-i)*u,p=s.x+t.x*f,_=s.z+t.z*f,g=.3,m=(Mt(p+g,_)-Mt(p-g,_))/(2*g),x=(Mt(p,_+g)-Mt(p,_-g))/(2*g),y=-m,v=1,L=-x,E=Math.hypot(y,v,L)||1;return{t:f,nx:y/E,ny:v/E,nz:L/E}}if(i=a,o=d,a>=e)break}return null}function Ex(s){const t=document.createElement("canvas");t.width=128,t.height=128;const e=t.getContext("2d");e.fillStyle="rgba(18, 26, 40, 0.82)",e.beginPath(),e.arc(64,64,52,0,Math.PI*2),e.fill(),e.lineWidth=9,e.strokeStyle="#ffffff",e.stroke(),e.fillStyle="#ffffff",e.font="bold 72px Arial, sans-serif",e.textAlign="center",e.textBaseline="middle",e.fillText(s,64,68);const n=new Ul(t),i=new co({map:n,transparent:!0,depthTest:!1}),o=new zl(i);return o.scale.set(2.5,2.5,1),o.renderOrder=10,o}function Tx(s,t){const e=t.attributes.position,n=t.attributes.normal,i=[],o=[];for(const[a,l,c]of s)for(let h=0;h<e.count;h++){i.push(e.getX(h)*a,e.getY(h)*l+c,e.getZ(h)*a);const d=n.getX(h)/a,u=n.getY(h)/l,f=n.getZ(h)/a,p=Math.hypot(d,u,f)||1;o.push(d/p,u/p,f/p)}const r=new we;return r.setAttribute("position",new qt(i,3)),r.setAttribute("normal",new qt(o,3)),r.computeBoundingSphere(),r}class Ax{scene;colliders=[];rayExtra=[];mapRects=[];coverPoints=[];explosives=[];batcher=new Mx;staticMesh=null;roadMesh=null;waterMesh;pointVisuals=[];clouds=[];dishes=[];smokePuffs=[];towerBeacon;towerBeaconMat=null;cloudsHidden=!1;navInvalid=[];treeCount=0;rockCount=0;constructor(t){this.scene=t,this.buildTerrain(),this.buildWater(),this.buildSkyDecor(),this.buildBattleSmoke(),this.buildRoads(),this.buildBridges(),this.buildTower(),this.buildBase(-1),this.buildBase(1),this.buildCheckpoint(),this.buildGasStation(),this.buildHillTop(),this.buildSouthFarm(),this.buildMidCover(),this.buildOuterCover(),this.buildTrenchProps(),this.buildFlankSigns(),this.buildForestLogs(),this.buildPlazas(),this.buildPointVisuals(),this.finalizeStatic(),this.buildScatter(),this.buildCoverPoints(),this.validateNavEdges()}textBoard(t,e,n,i){const o=Mt(t,e),r=document.createElement("canvas");r.width=256,r.height=96;const a=r.getContext("2d");a.fillStyle="rgba(20, 28, 40, 0.9)",a.fillRect(0,0,256,96),a.strokeStyle=i,a.lineWidth=8,a.strokeRect(4,4,248,88),a.fillStyle="#ffffff",a.font='bold 34px "Microsoft YaHei", Arial, sans-serif',a.textAlign="center",a.textBaseline="middle",a.fillText(n,128,50);const l=new Ul(r),c=new co({map:l,transparent:!0}),h=new zl(c);h.position.set(t,o+3,e),h.scale.set(5.2,1.95,1),this.scene.add(h),this.cyl(t,e,o,.13,2.5,z.woodDark,{solid:!1})}buildFlankSigns(){this.textBoard(-112,15.5,"南线 ↓ 农舍·桥","#ffd24a"),this.textBoard(116,27.5,"南线 ↓ 农舍·桥","#ffd24a"),this.textBoard(-40,72,"← C 侧翼","#7fd3ff"),this.textBoard(52,78,"C 侧翼 →","#7fd3ff"),this.textBoard(-84,-92,"伐木道","#d8b37a")}buildForestLogs(){const t=[[-66,-89,4.2,.35],[-42,-90,3.6,1.05],[-12,-92,4.4,-.55],[12,-97,3.8,.5],[34,-88,4,-.3],[40,-104,3.4,.9],[-50,-108,3.8,.2],[-2,-112,4,-.2]];for(const[e,n,i,o]of t){const r=Mt(e,n);qn(e,n,3)&&(this.isBlocked(e,n,1.4,r)||this.box(e,n,r,i,.72,.68,z.woodDark,{rotY:o,cover:"low"}))}}navBlocked(t,e,n,i){for(const o of this.colliders)if(!(i+1.55<o.minY||i+.45>o.maxY))if(o.kind==="box"){const r=o.maxX-o.minX,a=o.maxZ-o.minZ;if(Math.max(r,a)<1.5)continue;if(t>o.minX-n&&t<o.maxX+n&&e>o.minZ-n&&e<o.maxZ+n)return!0}else{if(o.r<1)continue;const r=t-o.x,a=e-o.z,l=o.r+n;if(r*r+a*a<l*l)return!0}return!1}validateNavEdges(){const t=new Array(gs.length).fill(!0),e=[];for(let n=0;n<gs.length;n++){const[i,o]=gs[n],[r,a]=be[i],[l,c]=be[o],h=Math.hypot(l-r,c-a),d=Math.max(2,Math.ceil(h/.65));let u="",f=this.ground(r,a);for(let p=0;p<=d;p++){const _=p/d,g=Yt(r,l,_),m=Yt(a,c,_),x=this.ground(g,m);if(!qn(g,m,1)){u=`out@${Math.round(g)},${Math.round(m)}`;break}if(this.navBlocked(g,m,.42,x)){u=`blocked@${Math.round(g)},${Math.round(m)}`;break}if(p>0&&Math.abs(x-f)/(h/d)>1.15){u=`steep@${Math.round(g)},${Math.round(m)}`;break}f=x}u&&(t[n]=!1,e.push({edge:`${Rh(i)}-${Rh(o)}`,reason:u}))}vx(t),this.navInvalid=e}getPathToPoint(t,e,n,i,o){return jl(t,e,n,i,o)}mudSlow(t,e){return px(t,e)}box(t,e,n,i,o,r,a,l={}){const c=l.rotY??0;if(this.batcher.addTRS(Ai,t,n+o/2,e,i,o,r,a,c),l.solid!==!1){const h=c===0?i/2:Math.max(i,r)/2,d=c===0?r/2:Math.max(i,r)/2;this.colliders.push({kind:"box",x:t,z:e,r:0,minX:t-h,maxX:t+h,minY:n,maxY:n+o,minZ:e-d,maxZ:e+d,cover:l.cover??(o>=1.4?"high":"low")}),i*r>=4.5&&o<=9&&this.mapRects.push({minX:t-i/2,maxX:t+i/2,minZ:e-r/2,maxZ:e+r/2})}}cyl(t,e,n,i,o,r,a={}){this.batcher.addTRS(Zo,t,n+o/2,e,i*2,o,i*2,r),a.solid!==!1&&this.colliders.push({kind:"cyl",x:t,z:e,r:i,minX:t-i,maxX:t+i,minY:n,maxY:n+o,minZ:e-i,maxZ:e+i,cover:a.cover??(o>=1.4?"high":"low")})}wallAlongX(t,e,n,i,o,r,a,l=[]){const c=new Set([t,e]);for(const d of l)c.add(te(d.c-d.w/2,t,e)),c.add(te(d.c+d.w/2,t,e));const h=[...c].sort((d,u)=>d-u);for(let d=0;d<h.length-1;d++){const u=h[d],f=h[d+1];if(f-u<.03)continue;const p=(u+f)/2,_=l.find(m=>p>m.c-m.w/2&&p<m.c+m.w/2),g=f-u;if(!_)this.box(p,n,i,g,o,r,a,{solid:!0});else{_.b>.05&&this.box(p,n,i,g,_.b,r,a,{solid:!0});const m=i+_.t;i+o-m>.05&&this.box(p,n,m,g,i+o-m,r,a,{solid:!0})}}}wallAlongZ(t,e,n,i,o,r,a,l=[]){const c=new Set([t,e]);for(const d of l)c.add(te(d.c-d.w/2,t,e)),c.add(te(d.c+d.w/2,t,e));const h=[...c].sort((d,u)=>d-u);for(let d=0;d<h.length-1;d++){const u=h[d],f=h[d+1];if(f-u<.03)continue;const p=(u+f)/2,_=l.find(m=>p>m.c-m.w/2&&p<m.c+m.w/2),g=f-u;if(!_)this.box(n,p,i,r,o,g,a,{solid:!0});else{_.b>.05&&this.box(n,p,i,r,_.b,g,a,{solid:!0});const m=i+_.t;i+o-m>.05&&this.box(n,p,m,r,i+o-m,g,a,{solid:!0})}}}hut(t,e,n,i,o,r,a,l,c="s"){const d=t-n/2,u=t+n/2,f=e-i/2,p=e+i/2,_=1.8,g={w:1.5,b:1.05,t:2.05};this.wallAlongX(d,u,p,r,o,.36,a,c==="s"?[{c:t,w:_,b:0,t:2.25}]:[{c:t,w:g.w,b:g.b,t:g.t}]),this.wallAlongX(d,u,f,r,o,.36,a,c==="n"?[{c:t,w:_,b:0,t:2.25}]:[{c:t,w:g.w,b:g.b,t:g.t}]),this.wallAlongZ(f+.36/2,p-.36/2,d,r,o,.36,a,c==="w"?[{c:e,w:_,b:0,t:2.25}]:[{c:e,w:1.3,b:g.b,t:g.t}]),this.wallAlongZ(f+.36/2,p-.36/2,u,r,o,.36,a,c==="e"?[{c:e,w:_,b:0,t:2.25}]:[{c:e,w:1.3,b:g.b,t:g.t}]),this.box(t,e,r+o,n+.8,.3,i+.8,l,{solid:!0}),this.box(t,e,r+o+.3,n+.34,.18,i+.34,z.roofWhite,{solid:!1}),this.box(t,e,r-.05,n-.3,.1,i-.3,z.concreteDark,{solid:!1}),this.box(t,p,r+2.08,n+.2,.12,.36+.12,z.woodDark,{solid:!1}),this.box(t,f,r+2.08,n+.2,.12,.36+.12,z.woodDark,{solid:!1})}crate(t,e,n,i,o=z.wood){this.box(t,e,n,i,i,i,o),this.box(t,e,n+i,i*1.04,.08,.18,z.woodDark,{solid:!1}),this.box(t,e,n+i,.18,.08,i*1.04,z.woodDark,{solid:!1})}sandbags(t,e,n,i,o){this.box(t,e,n,i,1.1,o,z.sandbag,{cover:"low"});const a=i>=o,l=a?i:o,c=Math.max(2,Math.round(l/.8));for(let h=0;h<c;h++){const d=(h-(c-1)/2)*(l/c);a?this.box(t+d,e,n+1.1,l/c+.06,.22,o*.86,z.sandbagDark,{solid:!1}):this.box(t,e+d,n+1.1,i*.86,.22,l/c+.06,z.sandbagDark,{solid:!1})}}lowWall(t,e,n,i,o,r=z.concrete){o?this.box(t,e,n,i,1.35,.7,r,{cover:"low"}):this.box(t,e,n,.7,1.35,i,r,{cover:"low"});const a=o?[i+.12,.14,.84]:[.84,.14,i+.12];this.box(t,e,n+1.35,a[0],a[1],a[2],z.concreteDark,{solid:!1})}container(t,e,n,i,o=0){if(this.box(t,e,n,5.6,2.6,2.6,i,{rotY:o}),o===0){for(let r=-2;r<=2;r++)this.box(t+r*1,e,n+.2,.16,2.2,2.66,z.metalDark,{solid:!1});this.box(t,e,n+2.6,5.7,.1,2.7,z.metalDark,{solid:!1})}else this.box(t,e,n+2.6,2.7,.1,5.7,z.metalDark,{solid:!1})}barrelMesh(t,e,n,i,o,r=5.5){const a=new Ye(.44,.44,1.12,8),l=new Qt({color:i,flatShading:!0}),c=new bt(a,l);if(c.position.set(t,n+.56,e),c.castShadow=!0,c.receiveShadow=!0,this.scene.add(c),o){const h=new bt(new Ye(.455,.455,.16,8),new Qt({color:z.yellow,flatShading:!0}));h.position.y=.16,c.add(h),this.explosives.push({x:t,z:e,y:n,radius:r,alive:!0,mesh:c}),this.batcher.addTRS(Zo,t,n+.46,e,.9,.08,.9,0)}this.colliders.push({kind:"cyl",x:t,z:e,r:.46,minX:t-.46,maxX:t+.46,minY:n,maxY:n+1.12,minZ:e-.46,maxZ:e+.46,cover:"low"})}canopy(t,e,n,i,o,r){const a=n/2-.4,l=i/2-.4;for(const c of[-1,1])for(const h of[-1,1])this.cyl(t+c*a,e+h*l,o,.28,3.5,z.metal,{cover:"high"});this.box(t,e,o+3.5,n,.32,i,r,{solid:!0}),this.box(t,e,o+3.82,n+.3,.12,i+.3,z.white,{solid:!1}),this.box(t-n/2+.5,e,o+3,.9,.5,i-1.4,z.red,{solid:!1}),this.box(t+n/2-.5,e,o+3,.9,.5,i-1.4,z.red,{solid:!1})}buildTerrain(){const o=new Jn(600,420,168,118);o.rotateX(-Math.PI/2);const r=o.attributes.position,a=new Float32Array(r.count*3),l=new St(z.grass),c=new St(z.grassDark),h=new St(z.rock),d=new St(z.rockDark),u=new St(14732696),f=new St(8020032),p=new St(5216842),_=new St(4160060),g=new St(10134938);for(let y=0;y<r.count;y++){const v=r.getX(y),L=r.getZ(y),E=Mt(v,L);r.setY(y,E);const T=1,P=(Mt(v+T,L)-Mt(v-T,L))/(2*T),b=(Mt(v,L+T)-Mt(v,L-T))/(2*T),M=Math.hypot(P,b),D=new St,G=.5+.5*Math.sin(v*.11+L*.07);D.copy(l).lerp(c,G*.7),Cx(v,L,xe[1].x,xe[1].z)<2704&&D.lerp(p,.55);const R=Ae(v);R<9e3&&Math.abs(L-R)<6.5&&D.lerp(u,.72),Js(v,L)>.25&&D.lerp(f,.75);const I=Math.hypot(v,L*.96);I<10.4&&I>-1&&D.lerp(g,.45),M>.55&&D.copy(h).lerp(d,nn((M-.55)*1.2)),Hd(v,L)>2&&D.lerp(_,.55),a[y*3]=D.r,a[y*3+1]=D.g,a[y*3+2]=D.b}o.setAttribute("color",new Je(a,3)),o.computeVertexNormals();const m=new Qt({vertexColors:!0,flatShading:!0}),x=new bt(o,m);x.receiveShadow=!0,x.name="terrain",this.scene.add(x)}buildWater(){const t=new Jn(620,440);t.rotateX(-Math.PI/2);const e=new Qt({color:z.water,transparent:!0,opacity:.82,flatShading:!0});this.waterMesh=new bt(t,e),this.waterMesh.position.y=rr,this.scene.add(this.waterMesh)}buildSkyDecor(){const t=new Qt({color:z.cloud,flatShading:!0}),e=Th(4242);for(let n=0;n<12;n++){const i=new Me,o=2+Math.floor(e()*2);for(let r=0;r<o;r++){const a=new bt(new vn(8+e()*7,3.2+e()*1.8,5.5+e()*3),t);a.position.set((r-(o-1)/2)*5.2,e()*1.2,e()*2.5),i.add(a)}i.position.set(-260+e()*520,52+e()*16,-170+e()*340),this.scene.add(i),this.clouds.push({obj:i,speed:.35+e()*.35})}}buildBattleSmoke(){const t=new Qt({color:4935509,transparent:!0,opacity:.34,flatShading:!0,depthWrite:!1}),e=new kl(1,0),n=[[-136,-46],[76,-70],[-78,68],[100,80],[26,104],[-170,82]];for(const[i,o]of n){const r=Mt(i,o);for(let a=0;a<4;a++){const l=new bt(e,t.clone());l.visible=!0,this.scene.add(l),this.smokePuffs.push({mesh:l,baseX:i,baseY:r+.5,baseZ:o,phase:a/4,speed:.085+a%2*.015})}}}buildRoads(){const t=[],e=[],n=[],i=new St(13806964),o=new St(12425314);let r=0;for(const c of fo){const h=Ar(c.pts,2.2),d=c.width/2,u=[];for(let f=0;f<h.length;f++){const p=h[Math.max(0,f-1)],_=h[Math.min(h.length-1,f+1)],g=_.x-p.x,m=_.z-p.z,x=Math.hypot(g,m)||1,y=-m/x,v=g/x;for(const L of[-1,1]){const E=h[f].x+y*d*L,T=h[f].z+v*d*L,P=io(E,T)+.07;t.push(E,P,T);const b=L<0?i:o;e.push(b.r,b.g,b.b),u.push(r++)}}for(let f=0;f<h.length-1;f++){const p=u[f*2],_=u[f*2+1],g=u[(f+1)*2],m=u[(f+1)*2+1];n.push(p,_,g,_,m,g)}}const a=new we;a.setAttribute("position",new qt(t,3)),a.setAttribute("color",new qt(e,3)),a.setIndex(n),a.computeVertexNormals();const l=new Qt({vertexColors:!0,flatShading:!0});this.roadMesh=new bt(a,l),this.roadMesh.receiveShadow=!0,this.scene.add(this.roadMesh)}buildBridges(){for(const t of Ni){const e=t.deckY;this.box(t.x,t.z,e-.45,t.halfW*2,.45,t.halfL*2,z.concrete,{solid:!1});for(const n of[-1,1])this.box(t.x,t.z+n*(t.halfL-.5),e-.5,t.halfW*1.9,2.6,1.1,z.concreteDark,{solid:!1});for(const n of[-1,1])this.box(t.x+n*(t.halfW-.28),t.z,e,.5,.62,t.halfL*2,z.concreteDark,{cover:"low"});for(const n of[-1,1])this.box(t.x,t.z+n*(t.halfL+t.ramp/2),e-1.4,t.halfW*2,.35,t.ramp+.4,z.woodDark,{solid:!1})}}buildTower(){const{x:t,z:e,baseY:n,height:i,antenna:o}=Pn,r=8;for(let a=0;a<r;a++){const l=n+i/r*a,c=i/r,h=Yt(1.9,.75,a/(r-1)),d=a%2===0?z.red:z.white;for(const f of[-1,1])for(const p of[-1,1])this.batcher.addTRS(Ai,t+f*h,l+c/2,e+p*h,.24,c,.24,d);for(const f of[-1,1])this.batcher.addTRS(Ai,t,l+c,e+f*h,h*2,.15,.15,d);for(const f of[-1,1])this.batcher.addTRS(Ai,t+f*h,l+c,e,.15,.15,h*2,d);const u=Math.hypot(h*2,c);this.batcher.addTRS(Ai,t,l+c/2,e+h,u*.9,.1,.1,z.metalDark,0);for(const f of[-1,1])this.batcher.addTRS(Ai,t+f*h,l+c/2,e,.1,.1,u*.9,z.metalDark)}this.box(t,e,n+1.2,6.6,.28,6.6,z.metalDark,{solid:!1}),this.box(t,e,n+8,4.8,.25,4.8,z.metal,{solid:!1}),this.cyl(t,e,n+i,.16,o,z.metal,{solid:!1}),this.cyl(t,e,n+i+o,.08,1.4,z.white,{solid:!1}),this.towerBeaconMat=new Le({color:16726831}),this.towerBeacon=new bt(new cn(.34,8,6),this.towerBeaconMat),this.towerBeacon.position.set(t,n+i+o+1.5,e),this.scene.add(this.towerBeacon);for(const[a,l,c]of[[1.5,6.5,.4],[-1.4,10.5,-.4],[.5,14.5,1.2]]){const h=new bt(new vn(1.5,1.1,.28),new Qt({color:z.white,flatShading:!0}));h.position.set(t+a,n+l,e+c),this.scene.add(h),this.dishes.push({obj:h,speed:.35})}this.colliders.push({kind:"cyl",x:t,z:e,r:1.5,minX:t-1.5,maxX:t+1.5,minZ:e-1.5,maxZ:e+1.5,minY:n,maxY:n+i,cover:"high"})}buildBase(t){const e=t*(t<0,192),n=t<0?-4:6,i=-t,o=t<0?z.containerBlue:z.containerRed,r=t<0?z.roofBlue:z.roofRed,a=.5,l=e+i*15,c=e-i*13.5;this.box(e,n-15,a,29,2.3,.55,z.concrete,{cover:"high"}),this.box(e,n+15,a,29,2.3,.55,z.concrete,{cover:"high"}),this.wallAlongZ(n-15,n-5.4,l,a,2.3,.55,z.concrete),this.wallAlongZ(n+5.4,n+15,l,a,2.3,.55,z.concrete),this.box(c,n,a,.55,2.3,30,z.concrete,{cover:"high"});for(const u of[-1,1])this.box(l,n+u*5.6,a,1,5.6,1,z.concreteDark);this.box(l,n,a+5.2,.7,.55,12.2,o,{solid:!1}),this.box(l,n,a+5.75,1.2,.35,13,r,{solid:!1});const h=e-i*1.5;this.box(h,n-11.2,a,16,3.1,4.6,z.concreteDark),this.box(h,n-11.2,a+3.1,17,.35,5.4,r,{solid:!0}),this.box(h+i*1.5,n+11.4,a,13.5,2.9,4,z.metalDark),this.box(h+i*1.5,n+11.4,a+2.9,14.6,.3,5,r,{solid:!0}),this.container(e-i*6.2,n-7.8,a,o),this.container(e-i*1,n+7.2,a,z.containerTeal);for(const[u,f]of[[-5,-6],[-3.6,-6.4],[-5.2,-4.6]])this.crate(e+i*u,n+f,a,1);this.sandbags(l+i*4.2,n-5.6,a,2.8,1),this.sandbags(l+i*4.2,n+5.6,a,2.8,1),this.barrelMesh(e+i*9.4,n-7.8,a,z.red,!0,5.6),this.cyl(e,n,a,.14,10.5,z.metal,{solid:!1});const d=new bt(new vn(2.4,1.3,.08),new Qt({color:o,flatShading:!0}));d.position.set(e+1.3,a+9.6,n),this.scene.add(d)}buildCheckpoint(){const t=xe[0].x,e=xe[0].z,n=.5;this.hut(t-.5,-16.2,15,7,3.4,n,z.concrete,z.roofBlue,"s"),this.box(t-1,4.8,n,9.2,3,5.8,z.concreteDark),this.box(t-1,4.8,n+3,10.2,.34,6.8,z.roofBlue,{solid:!0});const i=(e<-50,-96);this.box(i,e-7.2,n,1,5.4,1,z.concreteDark),this.box(i,e+7.2,n,1,5.4,1,z.concreteDark),this.box(i,e,n+5,.8,.55,15.4,z.blue,{solid:!1}),this.box(i,e,n+5.55,1.4,.28,16.2,z.roofBlue,{solid:!1}),this.box(t+11,e-6.8,n,2.2,2.5,2.2,z.concrete),this.box(t+11,e+6.8,n,2.2,2.5,2.2,z.concrete),this.box(t-19,e+7.4,n,2.2,2.5,2.2,z.concrete),this.lowWall(t+15,e+7.6,n,5.2,!0),this.lowWall(t+15,e-7.6,n,5.2,!0),this.sandbags(t-8,e-6.6,n,3.4,1),this.sandbags(t-10,e+7.4,n,3.4,1),this.sandbags(t+6,e+8,n,3,1),this.container(t-19.5,e-8.2,n,z.containerBlue),this.container(t+19.5,e+9,n,z.containerTeal);for(const[o,r]of[[-4,3],[-2.4,3.2],[-9,9],[8,-4.2]])this.crate(t+o,e+r,n,1.05);this.barrelMesh(t-5.5,e+8.4,n,z.red,!0,6),this.barrelMesh(t+12.5,e+9.2,n,z.red,!0,6),this.barrelMesh(t-22.5,e+6.2,n,z.orange,!1),this.barrelMesh(t+22,e-6,n,z.orange,!1)}buildGasStation(){const t=xe[3].x,e=xe[3].z,n=.5;this.hut(t-.5,e-8.6,14,7,3.3,n,z.brick,z.roofRed,"s"),this.canopy(t,e+8.2,10.5,6.4,n,z.roofRed),this.box(t-2.4,e+8.2,n,1.2,1.5,1.9,z.yellow),this.box(t+2.4,e+8.2,n,1.2,1.5,1.9,z.yellow),this.cyl(t-2.4,e+8.2,n+1.5,.16,1.15,z.metalDark,{solid:!1}),this.cyl(t+2.4,e+8.2,n+1.5,.16,1.15,z.metalDark,{solid:!1});const i=t-15;this.box(i,e-7,n,1,5.4,1,z.concreteDark),this.box(i,e+7,n,1,5.4,1,z.concreteDark),this.box(i,e,n+5,.8,.55,15,z.red,{solid:!1}),this.box(i,e,n+5.55,1.4,.28,15.8,z.roofRed,{solid:!1}),this.box(t-19,e+8,n,2.2,2.5,2.2,z.concrete),this.box(t-19,e-6.6,n,2.2,2.5,2.2,z.concrete),this.box(t+11,e-5.6,n,2.2,2.5,2.2,z.concrete),this.cyl(t+11.5,e+10.6,n,1.7,3.2,z.metal,{cover:"high"}),this.cyl(t+15.2,e+9.2,n,1.5,2.8,z.metalDark,{cover:"high"}),this.lowWall(t-14,e-7.8,n,4.8,!0),this.lowWall(t+12.5,e-4.6,n,4.4,!0),this.sandbags(t+7.5,e+4.2,n,3,1),this.sandbags(t-8,e+2.8,n,3.4,1),this.sandbags(t+4,e-4.2,n,3.2,1),this.container(t+19.5,e+5.2,n,z.containerRed),this.container(t-19,e-8.8,n,z.containerTeal);for(const[o,r]of[[6.5,6],[8,6.3],[-6.4,3.8],[16,-1.6]])this.crate(t+o,e+r,n,1.05);this.barrelMesh(t+5.2,e+11.4,n,z.red,!0,6.5),this.barrelMesh(t-6.4,e+7.6,n,z.red,!0,6),this.barrelMesh(t+17,e+11.8,n,z.orange,!1),this.barrelMesh(t-15.6,e+9.4,n,z.orange,!1),this.cyl(t-12.5,e+3.4,n,.14,4.4,z.metal,{solid:!1}),this.box(t-12.5,e+3.4,n+4.2,2.4,1.2,.22,z.red,{solid:!1})}buildHillTop(){const t=Fi.topY,e=new bt(new Ye(10.9,11,.22,36),new Qt({color:z.concreteDark,flatShading:!0}));e.position.set(0,t-.04,0),e.receiveShadow=!0,this.scene.add(e);const n=new bt(new jn(10.3,11.2,40),new Qt({color:z.concrete,flatShading:!0,side:De}));n.rotation.x=-Math.PI/2,n.position.set(0,t+.1,0),this.scene.add(n),this.hut(-4.2,-4.2,6.6,5.2,3,t,z.concrete,z.roofWhite,"s");for(const[i,o,r,a]of[[-8.8,2.2,3.6,!1],[8.8,-2.2,3.6,!1],[-3.4,8.4,4.4,!0],[4.8,-8.2,4,!0]])this.lowWall(i,o,t,r,a);this.sandbags(-8.6,-3.4,t,3,1),this.sandbags(7.8,4.2,t,3.2,1),this.sandbags(1.8,8.6,t,2.8,1);for(const[i,o]of[[6.2,-5.8],[7.4,-5.4],[5.2,6.2],[-8.8,3.4],[2,-8.2]])this.crate(i,o,t,.95);this.barrelMesh(4.8,.2,t,z.red,!0,6),this.barrelMesh(-1.2,6.2,t,z.orange,!1);for(let i=0;i<8;i++){const o=i/8*Math.PI*2+.3;this.batcher.addTRS(Ai,Math.cos(o)*11.6,t-.15,Math.sin(o)*11.6,1.7,.8,1.2,z.rock,o)}}buildSouthFarm(){const t=ci.x,e=ci.z,n=.5;this.hut(t-10,e-4,9.2,6,3.7,n,z.warehouseWood,z.roofRed,"e"),this.hut(t+10,e+2,7.4,5.2,3.2,n,z.warehouseWoodDark,z.roofWhite,"w"),this.cyl(t-5.6,e+7,n,2.1,6.6,z.metal,{cover:"high"}),this.batcher.addTRS(yx,t-5.6,n+7.2,e+7,4.6,1.8,4.6,z.roofRed),this.lowWall(t-3.2,e-7.2,n,4.4,!0,z.rock),this.lowWall(t+3.2,e+6.6,n,4.6,!0,z.rock),this.sandbags(t+1.8,e-3.2,n,3,1),this.sandbags(t-2,e+3.6,n,3.2,1);for(const[i,o]of[[.6,1.2],[2.2,.6],[-2.4,-2.6],[4.8,-4.4],[-4.6,2.2]])this.crate(t+i,e+o,n,1,z.sandbag);this.barrelMesh(t+3.6,e-.2,n,z.red,!0,5.8),this.barrelMesh(t-6.8,e-6.2,n,z.orange,!1)}buildMidCover(){for(const t of[-1,1]){const e=Mt(t*38,-44);this.box(t*38,-44,e,2.8,2,1.6,z.rock,{rotY:.25*t}),this.sandbags(t*42.4,-48.4,Mt(t*42.4,-48.4),3.2,1),this.crate(t*34.6,-47.2,Mt(t*34.6,-47.2),1.05),this.sandbags(t*34,-40.2,Mt(t*34,-40.2),2.6,1);const n=Mt(t*38,44);this.lowWall(t*38,44,n,5.4,!0),this.sandbags(t*43.2,47.6,Mt(t*43.2,47.6),3.2,1),this.barrelMesh(t*33.4,47,Mt(t*33.4,47),t<0?z.orange:z.red,t>0,5.2);const i=Mt(t*62,-21);this.lowWall(t*62,-21,i,4.6,!0),this.sandbags(t*66.5,-24.2,Mt(t*66.5,-24.2),2.8,1);const o=Mt(t*62,22);this.lowWall(t*62,22,o,4.6,!0),this.crate(t*66.4,19.4,Mt(t*66.4,19.4),1.05),this.container(t*76,15.2,Mt(t*76,15.2),t<0?z.containerBlue:z.containerRed)}}buildOuterCover(){for(const t of[-1,1]){const e=Mt(t*150,-70);this.box(t*150,-70,e,3.2,2.2,2,z.rock,{rotY:.3*t}),this.sandbags(t*145,-75,Mt(t*145,-75),3.2,1),this.crate(t*155,-66,Mt(t*155,-66),1.1),this.barrelMesh(t*158,-62,Mt(t*158,-62),z.red,!0,5.4),t*12+xe[1].x;const n=Mt(t*155,66);this.lowWall(t*155,66,n,4.4,!1),this.sandbags(t*150.5,70.5,Mt(t*150.5,70.5),2.8,1),this.crate(t*159,62,Mt(t*159,62),1),this.sandbags(t*132,2.4,Mt(t*132,2.4),3,1),this.crate(t*134,-2.4,Mt(t*134,-2.4),1);for(const i of Ni){if(Math.sign(i.x)!==t)continue;const o=i.z-i.halfL-i.ramp-1.4,r=i.z+i.halfL+i.ramp+1.4;this.sandbags(i.x+t*(i.halfW+1.4),o,Mt(i.x+t*(i.halfW+1.4),o),2.6,1),this.sandbags(i.x-t*(i.halfW+1.2),r,Mt(i.x-t*(i.halfW+1.2),r),2.6,1)}}}buildTrenchProps(){for(const t of uo)for(const e of[0,1]){const n=t.pts[e===0?t.pts.length-1:0],i=Mt(n[0],n[1]);this.isBlocked(n[0]+2,n[1],.8,i)||this.sandbags(n[0]+2,n[1],i,2.4,.9)}}buildPlazas(){const t=new Qt({color:z.concrete,flatShading:!0});for(const n of xe){if(n.id==="C")continue;const i=8.4,o=new bt(new no(i,28),t);o.rotation.x=-Math.PI/2,o.position.set(n.x,n.y+.045,n.z),o.receiveShadow=!0,this.scene.add(o)}const e=new bt(new no(7.5,24),new Qt({color:12165754,flatShading:!0}));e.rotation.x=-Math.PI/2,e.position.set(ci.x,.55,ci.z),e.receiveShadow=!0,this.scene.add(e)}finalizeStatic(){this.staticMesh=this.batcher.build(),this.staticMesh.name="static-batched",this.scene.add(this.staticMesh)}buildPointVisuals(){xe.forEach(t=>{const e=t.y+.09,n=new jn(We-.5,We,56);n.rotateX(-Math.PI/2);const i=new Le({color:z.ringNeutral,transparent:!0,opacity:.95,depthWrite:!1}),o=new bt(n,i);o.position.set(t.x,e,t.z),o.renderOrder=2,this.scene.add(o);const r=new no(We-.5,48);r.rotateX(-Math.PI/2);const a=new Le({color:z.ringNeutral,transparent:!0,opacity:.16,depthWrite:!1}),l=new bt(r,a);l.position.set(t.x,e-.01,t.z),l.renderOrder=1,this.scene.add(l);const c=new Le({color:Ws[lt],transparent:!0,opacity:.95,depthWrite:!1,side:De}),h=new bt(new we,c);h.position.set(t.x,e+.03,t.z),h.renderOrder=3,h.visible=!1,this.scene.add(h);const d=9.4;this.batcher.addTRS(Zo,t.x,t.y+d/2,t.z,.2,d,.2,z.metal),this.batcher.addTRS(Zo,t.x,t.y+.21,t.z,.72,.42,.72,z.concreteDark);const u=new Qt({color:z.yellow,flatShading:!0}),f=new bt(new cn(.22,8,6),u);f.position.set(t.x,t.y+d+.12,t.z),this.scene.add(f);const p=new Jn(2.9,1.75,8,3);p.translate(1.45,0,0);const _=new Qt({color:z.neutralFlag,flatShading:!0,side:De}),g=new bt(p,_);g.castShadow=!0;const m=new Me;m.position.set(t.x,t.y+1,t.z),m.add(g),this.scene.add(m);const x=Ex(t.id);x.position.set(t.x,t.y+d+2.1,t.z),this.scene.add(x);const y=p.attributes.position,v=new Float32Array(y.array.length);v.set(y.array),this.pointVisuals.push({ringMat:i,discMat:a,progMesh:h,progMat:c,progFrac:-1,progTeam:-1,carrier:m,flagMat:_,flagGeo:p,flagBase:v,finialMat:u,baseY:t.y,ringY:e})})}buildScatter(){const t=Th(20261222),e=[],n=[],i=(R,N,I)=>{if(!qn(R,N,Math.max(2.6,I)))return!0;for(const B of xe)if(Math.hypot(R-B.x,N-B.z)<14+I)return!0;if(Math.hypot(R-ci.x,N-ci.z)<13+I||Math.hypot(R+192,N+4)<18||Math.hypot(R-192,N-6)<18||Ch(R,N)<3.6+I)return!0;const k=Ae(R);if(k<9e3&&Math.abs(N-k)<9.5+I||Js(R,N)>.02)return!0;for(const B of ho)if(Math.abs(R-B.x)<B.halfW+4&&Math.abs(N-Ae(R))<11)return!0;for(const B of Ni)if(Math.abs(R-B.x)<B.halfW+2.5&&Math.abs(N-B.z)<B.halfL+B.ramp+2.5)return!0;return!1},o=(R,N,I)=>{if(i(R,N,I))return!1;const k=Mt(R,N);if(this.isBlocked(R,N,.9+I,k))return!1;for(const B of e)if(Math.hypot(B.x-R,B.z-N)<2.8)return!1;return!0},r=(R,N,I,k)=>{const B=Mt(R,N);e.push({x:R,z:N,s:I,variant:k}),this.colliders.push({kind:"cyl",x:R,z:N,r:.5*I,minX:R-.5*I,maxX:R+.5*I,minZ:N-.5*I,maxZ:N+.5*I,minY:B,maxY:B+2.6*I,cover:"low"})},a=(R,N,I,k,B)=>{const W=Mt(R,N);n.push({x:R,z:N,r:I,sy:k,variant:B}),this.colliders.push({kind:"cyl",x:R,z:N,r:I*.85,minX:R-I*.85,maxX:R+I*.85,minZ:N-I*.85,maxZ:N+I*.85,minY:W-.35*I,maxY:W+I*.95*k,cover:"high"})};for(let R=0;R<460;R++){const N=t()*Math.PI*2,I=11+t()*38,k=xe[1].x+Math.cos(N)*I,B=xe[1].z+Math.sin(N)*I*.95;let W=!1;for(const[K,et,it,ht]of[[-34,-108,8,5],[4,-68,7,5],[-46,-70,6,4.5],[18,-108,6,4]])((k-K)/it)**2+((B-et)/ht)**2<1&&(W=!0);W||I>24&&t()<.3||o(k,B,.35)&&r(k,B,.85+t()*.38,t()<.5?0:1)}for(const[R,N,I,k,B]of[[-6,-104,14,7,16],[-44,-102,10,6,12],[6,-108,9,5,10]])for(let W=0;W<B;W++){const K=R+(t()-.5)*I*2,et=N+(t()-.5)*k*2;o(K,et,.35)&&r(K,et,.88+t()*.34,t()<.5?0:1)}const l=[[28,-98,7,8],[36,-74,6,7],[44,-104,6,6],[18,-112,5,5],[58,-86,6,6],[66,-60,5,6],[76,-98,5,5],[98,-74,6,7],[128,-60,5,6],[152,-88,6,7],[168,-44,5,5],[142,-114,5,5],[122,24,5,6],[162,78,6,6],[120,104,6,6],[80,108,5,6],[52,56,4.5,4],[188,46,4,4],[92,-18,4,4],[70,44,4.5,4],[106,34,4.5,4],[40,20,4,4],[64,-4,4,4]];for(const[R,N,I,k]of l)for(const B of[-1,1])for(let W=0;W<k;W++){const K=B*(R+(t()-.5)*I*2),et=N+(t()-.5)*I*2;o(K,et,.4)&&r(K,et,.82+t()*.4,t()<.5?0:1)}for(let R=0;R<1200&&e.length<300;R++){const N=(t()*2-1)*208,I=(t()*2-1)*146;o(N,I,.9)&&r(N,I,.8+t()*.45,t()<.5?0:1)}const c=[[-30,-76,1.5,1],[0,-98,1.4,.9],[-34,-92,1.2,1.1],[-2,-74,1.1,.85],[42,-46,1.5,1],[-42,-46,1.5,1],[46,46,1.4,.95],[-46,46,1.4,.95],[18,-34,1.3,.9],[-18,-34,1.3,.9],[26,34,1.2,1],[-26,34,1.2,1]];for(const[R,N,I,k]of c)qn(R,N,2.4)&&Ch(R,N)>3.5&&!this.isBlocked(R,N,.8,Mt(R,N))&&Js(R,N)<.05&&a(R,N,I,k,t()<.5?0:1);for(let R=0;R<700&&n.length<72;R++){const N=(t()*2-1)*200,I=(t()*2-1)*140;if(i(N,I,1.2)||this.isBlocked(N,I,1.4,Mt(N,I)))continue;let k=!1;for(const B of xe)Math.hypot(N-B.x,I-B.z)<12&&(k=!0);k||a(N,I,.7+t()*.75,.75+t()*.35,t()<.5?0:1)}for(const[R,N,I,k]of[[-30,-92,3.4,.5],[-4,-84,3,-.4],[-26,-70,3.2,1],[-8,-98,2.8,.2]]){const B=Mt(R,N);qn(R,N,2)&&!this.isBlocked(R,N,1.2,B)&&this.box(R,N,B,I,.65,.6,z.woodDark,{rotY:k,cover:"low"})}this.treeCount=e.length,this.rockCount=n.length;const h=new Qt({color:16777215,flatShading:!0}),d=new Ye(1,1,1,6),u=new Ui(d,h,e.length),f=new Hi(1,1,7).toNonIndexed(),p=Tx([[1.75,2.3,2],[1.35,1.9,3.15],[.95,1.5,4.25]],f),_=new Ui(p,h,e.length),g=new se,m=new ln,x=new St,y=new St(z.treeLeaf),v=new St(z.treeLeaf2),L=new St(z.treeTrunk);e.forEach((R,N)=>{const I=Mt(R.x,R.z);g.compose(new A(R.x,I+1*R.s,R.z),m,new A(.26*R.s,2*R.s,.26*R.s)),u.setMatrixAt(N,g),u.setColorAt(N,L),g.compose(new A(R.x,I,R.z),m,new A(R.s,R.s,R.s)),_.setMatrixAt(N,g),_.setColorAt(N,x.copy(R.variant===0?y:v))});for(const R of[u,_])R.castShadow=!0,R.receiveShadow=!0,R.frustumCulled=!1,R.instanceMatrix.needsUpdate=!0,R.instanceColor&&(R.instanceColor.needsUpdate=!0),this.scene.add(R);const E=new Ol(1,0),T=E.index?E.toNonIndexed():E,P=new Qt({color:16777215,flatShading:!0}),b=new Ui(T,P,n.length),M=new St(z.rock),D=new St(z.rockDark),G=new qe;n.forEach((R,N)=>{const I=Mt(R.x,R.z);m.setFromEuler(G.set(0,N*1.73+R.r,0)),g.compose(new A(R.x,I+R.r*.35*R.sy,R.z),m,new A(R.r,R.r*.72*R.sy,R.r)),b.setMatrixAt(N,g),b.setColorAt(N,x.copy(R.variant===0?M:D))}),m.identity(),b.castShadow=!0,b.receiveShadow=!0,b.frustumCulled=!1,b.instanceMatrix.needsUpdate=!0,b.instanceColor&&(b.instanceColor.needsUpdate=!0),this.scene.add(b)}buildCoverPoints(){const t=new A,e=new A,n=(i,o,r,a)=>{if(!qn(i,o,3.2))return;const l=Mt(i,o);if(bs(i,o)!==null||Js(i,o)>.12||Math.abs(l-r)>4.5||this.isBlocked(i,o,.46,l))return;const h=r-l;if(h<.95||h>5)return;const d=this.colliders[a],u=d.kind==="box"?(d.minX+d.maxX)/2:d.x,f=d.kind==="box"?(d.minZ+d.maxZ)/2:d.z;let p=i-u,_=o-f;const g=Math.hypot(p,_)||1;p/=g,_/=g,t.set(i,l+1,o),e.set(u,l+1,f);const m=Math.hypot(u-i,f-o);if(!(m<.2)&&(Ah.subVectors(e,t).multiplyScalar(1/m),!!this.raycast(t,Ah,m+.7))){for(const x of this.coverPoints)if(Math.hypot(x.x-i,x.z-o)<.9)return;this.coverPoints.push({x:i,y:l,z:o,stance:h>=1.9?1:0,coverIdx:a,nx:p,nz:_})}};this.colliders.forEach((i,o)=>{if(i.kind==="box"){const r=i.maxX-i.minX,a=i.maxZ-i.minZ,l=i.maxY-i.minY;if(l<.95||l>7||r<.7||a<.7)return;const c=Mt((i.minX+i.maxX)/2,(i.minZ+i.maxZ)/2);if(i.minY-c>2.6||i.maxY-i.minY<.05)return;const h=.64;n((i.minX+i.maxX)/2,i.minZ-h,i.maxY,o),n((i.minX+i.maxX)/2,i.maxZ+h,i.maxY,o),n(i.minX-h,(i.minZ+i.maxZ)/2,i.maxY,o),n(i.maxX+h,(i.minZ+i.maxZ)/2,i.maxY,o)}else{const r=i.maxY-i.minY;if(i.r<.4||r<1.25||r>7)return;const a=Mt(i.x,i.z);if(i.minY-a>2.6)return;for(let l=0;l<4;l++){const c=l/4*Math.PI*2+.4;n(i.x+Math.cos(c)*(i.r+.66),i.z+Math.sin(c)*(i.r+.66),i.maxY,o)}}})}setCloudsHidden(t){this.cloudsHidden=t;for(const e of this.clouds)e.obj.visible=!t}update(t){for(const e of this.pointVisuals){const n=e.flagGeo.attributes.position,i=e.flagBase;for(let o=0;o<n.count;o++){const r=i[o*3],a=i[o*3+1],l=r/2.9;n.setZ(o,Math.sin(r*2.4-t*7.5)*.2*l+Math.sin(a*3.2+t*4.6)*.05*l)}n.needsUpdate=!0,e.flagGeo.computeVertexNormals()}for(const e of this.dishes)e.obj.rotation.y=t*e.speed;if(!this.cloudsHidden)for(const e of this.clouds)e.obj.position.x+=e.speed*.016,e.obj.position.x>276&&(e.obj.position.x=-276);this.waterMesh.position.y=rr+Math.sin(t*1.3)*.015;for(const e of this.smokePuffs){const n=(e.phase+t*e.speed)%1;e.mesh.position.set(e.baseX+Math.sin(t*.9+e.phase*6)*.8+n*5.2,e.baseY+n*18,e.baseZ+Math.cos(t*.7+e.phase*5)*.6+n*1.4),e.mesh.scale.setScalar(.8+n*2.9),e.mesh.rotation.y=t*.4+e.phase*4;const i=e.mesh.material;i.opacity=Math.sin(n*Math.PI)*.4}if(this.towerBeaconMat){const e=.5+.5*Math.sin(t*3.4);this.towerBeaconMat.color.setRGB(1,.12+.26*e,.08),this.towerBeacon.scale.setScalar(.38+.22*e)}}setPointVisual(t,e,n,i,o){const r=this.pointVisuals[t];if(!r)return;const a=e>.02?lt:e<-.02?It:-1,l=a===lt?Ws[lt]:a===It?Ws[It]:z.ringNeutral,c=.5+.5*Math.sin(o*7);i?(r.ringMat.color.setHex(c>.5?16765503:16777215),r.discMat.color.setHex(16765503),r.discMat.opacity=.14+c*.12):(r.ringMat.color.setHex(l),r.discMat.color.setHex(l),r.discMat.opacity=.13+(n!==null?.05*c+.04:0));const h=Math.abs(e);r.carrier.position.y=r.baseY+1+h*6;const d=a===lt?_h[lt]:a===It?_h[It]:z.neutralFlag;if(r.flagMat.color.setHex(d),r.finialMat.color.setHex(a===-1?z.yellow:Ws[a]),n===null)r.progMesh.visible=!1;else{const f=n===lt?(e+1)/2:(1-e)/2;if(Math.abs(f-r.progFrac)>.012||r.progTeam!==n){r.progFrac=f,r.progTeam=n,r.progMesh.geometry.dispose();const p=nn(f),_=new jn(We+.12,We+.62,56,1,Math.PI/2,Math.max(.02,p*Math.PI*2));_.rotateX(-Math.PI/2),r.progMesh.geometry=_}r.progMat.color.setHex(Ws[n]),r.progMesh.visible=!0}}ground(t,e){return io(t,e)}support(t,e,n){let i=io(t,e);for(const r of this.colliders){if(r.maxY<=i+.02||r.maxY>n+.45)continue;let a=!1;if(r.kind==="box")a=t>=r.minX-.12&&t<=r.maxX+.12&&e>=r.minZ-.12&&e<=r.maxZ+.12;else{const l=t-r.x,c=e-r.z,h=r.r+.12;a=l*l+c*c<=h*h}a&&(i=r.maxY)}const o=bs(t,e);return o!==null&&(i=Math.max(i,o)),i}resolveCircle(t,e,n){const i=Yl(t.x,t.z,n+.2);if(i.moved){const o=i.x-t.x,r=i.z-t.z,a=Math.hypot(o,r)||1;t.x=i.x,t.z=i.z;const l=e.x*(o/a)+e.z*(r/a);l<0&&(e.x-=l*(o/a),e.z-=l*(r/a))}for(let o=0;o<2;o++)for(const r of this.colliders)if(!(t.y+1.55<r.minY||t.y+.45>r.maxY))if(r.kind==="box"){const a=te(t.x,r.minX,r.maxX),l=te(t.z,r.minZ,r.maxZ),c=t.x-a,h=t.z-l,d=c*c+h*h;if(d>=n*n)continue;if(d>1e-8){const u=Math.sqrt(d),f=c/u,p=h/u,_=n-u+.001;t.x+=f*_,t.z+=p*_;const g=e.x*f+e.z*p;g<0&&(e.x-=g*f,e.z-=g*p)}else{const u=t.x-r.minX,f=r.maxX-t.x,p=t.z-r.minZ,_=r.maxZ-t.z,g=Math.min(u,f,p,_);g===u?t.x=r.minX-n-.001:g===f?t.x=r.maxX+n+.001:g===p?t.z=r.minZ-n-.001:t.z=r.maxZ+n+.001}}else{const a=t.x-r.x,l=t.z-r.z,c=r.r+n,h=a*a+l*l;if(h>=c*c)continue;const d=Math.sqrt(h)||1e-4,u=a/d,f=l/d,p=c-d+.001;t.x+=u*p,t.z+=f*p;const _=e.x*u+e.z*f;_<0&&(e.x-=_*u,e.z-=_*f)}}isBlocked(t,e,n,i){for(const o of this.colliders)if(!(i+1.55<o.minY||i+.45>o.maxY))if(o.kind==="box"){if(t>o.minX-n&&t<o.maxX+n&&e>o.minZ-n&&e<o.maxZ+n)return!0}else{const r=t-o.x,a=e-o.z,l=o.r+n;if(r*r+a*a<l*l)return!0}return!1}raycast(t,e,n){let i=null,o=n;for(const a of this.colliders){const l=hl(t,e,a,o);l&&l.t<o&&(o=l.t,i=a.cover?{...l,cover:a.cover}:l)}for(const a of this.rayExtra){const l=hl(t,e,a,o);l&&l.t<o&&(o=l.t,i=a.cover?{...l,cover:a.cover}:l)}const r=wx(t,e,o);return r&&r.t<o&&(o=r.t,i=r),i}blockedLOS(t,e){const n=e.x-t.x,i=e.y-t.y,o=e.z-t.z,r=Math.hypot(n,i,o);if(r<.01)return!1;const a=new A(n/r,i/r,o/r),l=this.raycast(t,a,r-.5);return l!==null&&l.t<r-.5}debugInfo(){return{towerTopY:Pn.baseY+Pn.height,towerAntennaTopY:Pn.baseY+Pn.height+Pn.antenna+.7,towerPos:[Pn.x,Pn.z],hillTopY:Math.round(Mt(0,0)*100)/100,cloudsVisible:!this.cloudsHidden,clouds:this.clouds.length,trees:this.treeCount,rocks:this.rockCount,staticTris:this.batcher.tris,roads:fo.length,navNodes:be.length,coverPoints:this.coverPoints.length,coverHigh:this.coverPoints.filter(t=>t.stance===1).length,coverLow:this.coverPoints.filter(t=>t.stance===0).length,fords:ho.map(t=>({x:t.x,halfW:t.halfW,bedY:Math.round(Mt(t.x,Ae(t.x))*100)/100})),trenches:uo.length,trenchesInput:Vd.length,mounds:Tr.map(t=>({x:t.x,z:t.z,h:t.h,topY:Math.round(Mt(t.x,t.z)*100)/100})),terracing:{top:Math.round(Mt(0,0)*100)/100,mid:Math.round(Mt(16.5,0)*100)/100,low:Math.round(Mt(25.5,0)*100)/100,foot:Math.round(Mt(36,0)*100)/100},bridges:Ni.map(t=>({name:t.name,x:t.x,z:Math.round(t.z*10)/10,halfW:t.halfW,deckY:bs(t.x,t.z)})),waterY:rr,streamSamples:[-190,-156,-124,-84,-64,64,84,124,156,190].map(t=>[t,Ae(t)>9e3?9999:Math.round(Ae(t)*10)/10]),staticMeshTris:this.staticMesh?this.batcher.tris:0,roadMesh:this.roadMesh!==null,playPoly:Xe.length,playArea:Math.round(cx()),playBounds:{...Gl},points:xe.map(t=>({id:t.id,x:t.x,y:t.y,z:t.z})),bases:[gi.W,gi.E],explosives:this.explosives.length,streamSpan:ll,navEdges:gs.length,navEdgesInvalid:this.navInvalid.length,navInvalid:this.navInvalid,ridgeSamples:Gd.map(t=>({name:t.name,h:t.h,at:t.pts.map(e=>Math.round(Mt(e[0],e[1])*100)/100)})),hollowSamples:Zl.map(t=>({name:t.name,slow:t.slow,at:t.pts.map(e=>Math.round(Mt(e[0],e[1])*100)/100)})),flankChannel:mx}}}function Cx(s,t,e,n){return(s-e)*(s-e)+(t-n)*(t-n)}const us={minX:-252,maxX:252,minZ:-160,maxZ:168},ke=[[-244,8],[-238,-42],[-214,-82],[-188,-128],[-142,-148],[-92,-146],[-48,-156],[6,-154],[58,-152],[104,-140],[158,-130],[198,-92],[228,-50],[246,2],[242,52],[226,96],[192,124],[142,132],[96,154],[42,162],[-8,156],[-58,152],[-108,142],[-154,118],[-196,92],[-224,62]];function An(s){return 10*Math.sin(s*.02)+s*.02}function _i(s){return 84+8*Math.sin((s-40)*.016)}function _r(s,t){return Math.abs(s-An(t))}const dl=6.2,Rx=11.5;function yt(s,t){let e=.6;e+=2.2*Math.exp(-((s+145)**2+(t-25)**2)/7688),e+=13*Math.exp(-((s+52)**2+(t+88)**2)/3528),e+=2.6*Math.exp(-((s+2)**2+(t-2)**2)/2312),e-=3.1*Math.exp(-((s-45)**2+(t-86)**2)/2888),e+=4.8*Math.exp(-((s-150)**2+(t+26)**2)/4232),e+=2*Math.exp(-((s+82)**2)/288)*Math.exp(-((t+104)**2)/5408),e-=.5*Math.exp(-((t-_i(s))**2)/200)*Ie(-120,-70,s);const n=_r(s,t),i=1-Ie(dl,Rx,n);e=Yt(e,-2.7,i);{const r=Math.abs(s),a=(1-Ie(8,17,r))*Ie(5.6,7.2,r)*(1-Ie(4.4,5.8,Math.abs(t)));e=Yt(e,5,a)}return e}function mn(s,t){return yt(s,t)}function ul(s,t){return Math.abs(s)<=15&&Math.abs(t)<=4.6?5:null}function qd(s,t,e){let n=!1;for(let i=0,o=e.length-1;i<e.length;o=i++){const r=e[i][0],a=e[i][1],l=e[o][0],c=e[o][1];a>t!=c>t&&s<(l-r)*(t-a)/(c-a)+r&&(n=!n)}return n}function Zd(s,t,e,n,i,o){const r=i-e,a=o-n,l=r*r+a*a||1,c=te(((s-e)*r+(t-n)*a)/l,0,1);return Math.hypot(s-(e+r*c),t-(n+a*c))}function Px(s,t){let e=1/0;for(let n=0,i=ke.length-1;n<ke.length;i=n++)e=Math.min(e,Zd(s,t,ke[i][0],ke[i][1],ke[n][0],ke[n][1]));return qd(s,t,ke)?e:-e}function _s(s,t,e=0){return qd(s,t,ke)&&Px(s,t)>=e}function $d(s,t,e=.6){if(_s(s,t,e))return{x:s,z:t,moved:!1};let n=s,i=t,o=1/0;for(let d=0,u=ke.length-1;d<ke.length;u=d++){const f=ke[u][0],p=ke[u][1],_=ke[d][0],g=ke[d][1],m=_-f,x=g-p,y=m*m+x*x||1,v=te(((s-f)*m+(t-p)*x)/y,0,1),L=f+m*v,E=p+x*v,T=Math.hypot(s-L,t-E);T<o&&(o=T,n=L,i=E)}const r=0,a=0,l=r-n,c=a-i,h=Math.hypot(l,c)||1;return{x:n+l/h*(e+.35),z:i+c/h*(e+.35),moved:!0}}const Yn=(s,t)=>Math.round(yt(s,t)*10)/10,xs=[{id:"A",name:"A 西岸旧镇",desc:"西岸旧镇",x:-145,y:Yn(-145,25),z:25,levelY:Yn(-145,25),levelTol:3},{id:"B",name:"B 泵站",desc:"北坡泵站",x:-46,y:Yn(-46,-80),z:-80,levelY:Yn(-46,-80),levelTol:3},{id:"C",name:"C 双层渠桥",desc:"双层渠桥",x:0,y:5,z:0,levelY:5,levelTol:2.6},{id:"D",name:"D 南岸货场",desc:"南岸货场",x:43,y:Yn(43,84),z:84,levelY:Yn(43,84),levelTol:3},{id:"E",name:"E 东岸料场",desc:"东岸料场",x:145,y:Yn(145,-23),z:-23,levelY:Yn(145,-23),levelTol:3}],Li={W:{x:-226,z:35},E:{x:230,z:-35}},Ko=[{x:-127,z:43},{x:127,z:-43}],Dh=[1,0,0,0,-1],oo=[{pts:[[-226,35],[-186,30],[-160,28],[-145,25],[-125,12],[-96,-8],[-70,-34],[-56,-60],[-46,-80]],width:5.2},{pts:[[-145,25],[-134,44],[-108,6],[-74,-2],[-48,-8],[-26,-6],[-15,0]],width:4.8},{pts:[[0,0],[15,4],[38,10],[62,8],[88,2],[112,-6],[145,-23]],width:5.6},{pts:[[-46,-80],[-24,-54],[-12,-34],[-14,-16],[-20,-4]],width:4.2},{pts:[[-145,25],[-120,42],[-92,56],[-56,70],[-8,78],[22,82],[43,84]],width:4.6},{pts:[[43,84],[78,96],[108,78],[128,52],[142,22],[150,0],[145,-23]],width:4.6},{pts:[[-20,4],[-26,28],[-46,58],[-8,78]],width:3.8},{pts:[[15,-4],[24,-24],[40,-44],[72,-52],[104,-58],[132,-46],[145,-23]],width:4.2},{pts:[[145,-23],[170,-38],[198,-36],[230,-35]],width:4.8},{pts:[[-145,25],[-178,28],[-202,44],[-226,35]],width:4.2}],fl=[{name:"C 双层渠桥",x:0,z:0,halfW:15,halfL:4.6,ramp:8,deckY:5,kind:"double"},{name:"北检修栈桥",x:An(-58),z:-58,halfW:1.3,halfL:12,ramp:0,deckY:.4,kind:"foot"},{name:"南农桥",x:An(58),z:58,halfW:2,halfL:12,ramp:0,deckY:-.2,kind:"foot"}],Kd=[{x:An(-118),halfW:4.5,bedY:-2.7},{x:An(118),halfW:4.5,bedY:-2.7}],js=[{pts:[[-64,-104],[-30,-108],[-10,-104]]},{pts:[[-74,-66],[-64,-56],[-58,-44]]},{pts:[[24,110],[48,116],[70,108]]},{pts:[[132,36],[124,58],[106,72]]}],pl=[{x:-100,z:-84,r:16,h:3.2},{x:-118,z:62,r:18,h:3},{x:92,z:-88,r:18,h:3.4},{x:112,z:82,r:16,h:2.8}],Be={x:-170,z:6,baseY:Yn(-170,6),height:20,antenna:3.8},Vi=[["W_base",-226,35],["W_gate_n",-218,20],["W_gate_s",-220,52],["A",-145,25],["A_gate_n",-152,10],["A_gate_s",-136,40],["A_alley_n",-125,12],["A_alley_s",-120,42],["A_back_e",-112,26],["r_c0",-106,12],["r_c1",-74,-2],["r_c2",-48,-8],["r_c3",-34,-14],["nw_0",-190,5],["nw_1",-160,-12],["nw_2",-130,-30],["nw_3",-102,-46],["nw_4",-76,-60],["B_w_gate",-62,-69],["B",-46,-80],["B_gate_n",-52,-100],["B_gate_e",-30,-92],["B_ne",-18,-98],["B_s_gate",-46,-56],["B_se",-28,-58],["B_sw",-68,-90],["orchard_1",-28,-112],["orchard_2",-6,-104],["b_c_ridge",-24,-54],["b_c_high",-12,-36],["c_n_ridge",-10,-22],["c_w_footN",-24,-10],["w_dike_0",-32,-38],["w_dike_1",-26,-18],["C_w_gateN",-24,-8.6],["C_w_gateS",-24,9],["C_w_court",-20,0],["C_bridge_w",-15,0],["C_mid",0,0],["C_bridge_e",15,0],["C_e_gateN",24,-9],["C_e_gateS",24,9],["C_e_yard",20,0],["canal_n",-10,-124],["canal_ford_n",-5,-118],["canal_under_n",-5,-14],["canal_under_m",-5,0],["canal_under_s",-5,14],["canal_ford_s",-5,118],["under_e_n",5,-14],["under_e_s",5,14],["e_dike_0",34,-30],["e_dike_1",28,-14],["s_w",-30,38],["s_sw",-46,58],["D_nw",-8,58],["D_w",10,82],["D",43,84],["D_n_gate",40,64],["D_n",44,62],["D_e",74,76],["D_s",44,108],["D_se",72,104],["D_sw",14,106],["farm_s",58,62],["bridge_s_w",-22,46],["bridge_s_e",22,48],["ce_0",40,12],["ce_1",64,8],["ce_2",90,2],["ce_3",114,-6],["E_w_gate",130,-14],["ne_0",38,-26],["ne_1",70,-46],["ne_2",102,-58],["ne_3",130,-48],["E_n_gate",138,-36],["E",145,-23],["E_n",158,-42],["E_e",170,-22],["E_s",162,0],["E_base_n",214,-50],["E_base_s",214,-20],["E_base",230,-35],["E_gate_n",215,-48],["E_gate_s",216,-18],["se_0",78,96],["se_1",106,78],["se_2",128,52],["se_3",142,22],["se_4",152,4],["ne_out_0",66,-84],["ne_out_1",102,-92],["ne_out_2",140,-82],["ne_out_3",178,-62]],Dx=[["W_base","W_gate_n"],["W_base","W_gate_s"],["W_base","A"],["W_gate_n","nw_0"],["W_gate_s","A_gate_s"],["W_gate_n","A_gate_n"],["A","A_gate_n"],["A","A_gate_s"],["A","A_alley_n"],["A","A_alley_s"],["A_gate_n","A_alley_n"],["A_gate_s","A_alley_s"],["A_alley_n","A_back_e"],["A_alley_s","A_back_e"],["A_alley_s","r_c0"],["r_c0","r_c1"],["r_c1","r_c2"],["r_c2","r_c3"],["r_c3","C_w_gateN"],["r_c3","C_w_gateS"],["r_c2","w_dike_1"],["A_alley_n","r_c0"],["A_alley_n","nw_1"],["A_alley_s","s_sw"],["A_back_e","A"],["nw_0","nw_1"],["nw_1","nw_2"],["nw_2","nw_3"],["nw_3","nw_4"],["nw_4","B_w_gate"],["B_w_gate","B"],["B_w_gate","B_sw"],["B","B_gate_n"],["B","B_gate_e"],["B","B_s_gate"],["B","B_sw"],["B_gate_n","orchard_1"],["B_s_gate","b_c_ridge"],["B_s_gate","B_se"],["B_sw","B_s_gate"],["B_sw","nw_4"],["orchard_1","B_ne"],["B_ne","orchard_2"],["orchard_2","b_c_ridge"],["b_c_ridge","b_c_high"],["b_c_high","c_n_ridge"],["c_n_ridge","c_w_footN"],["c_w_footN","C_w_gateN"],["C_w_gateN","C_w_court"],["C_w_gateS","C_w_court"],["c_w_footN","C_w_gateS"],["B_s_gate","w_dike_0"],["w_dike_0","w_dike_1"],["w_dike_1","C_w_gateN"],["w_dike_1","C_w_gateS"],["C_w_court","C_bridge_w"],["C_bridge_w","C_mid"],["C_mid","C_bridge_e"],["C_bridge_e","C_e_yard"],["C_e_yard","C_e_gateN"],["C_e_yard","C_e_gateS"],["C_e_gateN","ce_0"],["C_e_gateS","ce_0"],["C_e_gateS","farm_s"],["canal_n","canal_ford_n"],["canal_ford_n","canal_under_n"],["canal_under_n","canal_under_m"],["canal_under_m","canal_under_s"],["canal_under_s","canal_ford_s"],["canal_ford_s","D_sw"],["canal_under_n","under_e_n"],["canal_under_m","under_e_n"],["canal_under_m","under_e_s"],["canal_under_s","under_e_s"],["under_e_n","C_e_gateN"],["under_e_s","C_e_gateS"],["C_e_gateN","e_dike_0"],["e_dike_0","e_dike_1"],["e_dike_1","C_e_gateN"],["e_dike_1","ne_0"],["e_dike_0","ne_0"],["C_e_gateS","ce_0"],["ce_0","ce_1"],["ce_1","ce_2"],["ce_2","ce_3"],["ce_3","E_w_gate"],["E_w_gate","E"],["E_w_gate","E_s"],["ce_0","ne_0"],["ne_0","ne_1"],["ne_1","ne_2"],["ne_2","ne_3"],["ne_3","E_n_gate"],["E_n_gate","E"],["E_n_gate","E_n"],["E","E_n"],["E","E_e"],["E","E_s"],["E_base","E_gate_n"],["E_base","E_gate_s"],["E_base","E"],["E_gate_n","E_base_n"],["E_gate_s","E_base_s"],["E_base_n","E_n"],["E_base_s","E_s"],["E_base_n","ne_out_3"],["E_base_s","se_3"],["C_w_gateS","s_w"],["s_w","s_sw"],["s_w","bridge_s_w"],["s_sw","D_w"],["s_sw","bridge_s_w"],["bridge_s_w","bridge_s_e"],["bridge_s_e","farm_s"],["bridge_s_e","D_nw"],["bridge_s_e","ce_0"],["D_nw","D_w"],["D_nw","D_n_gate"],["D_w","D"],["D_n_gate","D"],["D_n_gate","D_n"],["D","D_e"],["D","D_s"],["D_s","D_se"],["D_s","D_sw"],["D_sw","D_w"],["D_e","se_0"],["D_e","farm_s"],["D_e","se_1"],["D_se","se_0"],["se_0","se_1"],["se_1","se_2"],["se_2","se_3"],["se_3","se_4"],["se_4","E_s"],["se_3","E_base_s"],["ne_1","ne_out_0"],["ne_out_0","ne_out_1"],["ne_out_1","ne_out_2"],["ne_out_2","ne_out_3"],["ne_out_3","E_base_n"],["ne_out_2","E_n_gate"],["farm_s","se_1"],["farm_s","D_e"]],Se=Vi.map(([,s,t])=>({x:s,z:t})),xr={};Vi.forEach(([s],t)=>{xr[s]=t});const $n=Dx.map(([s,t])=>[xr[s],xr[t]]),Oe=s=>s.map(t=>xr[t]),Lx=Vi,Jd=Oe(["A","B","C_mid","D","E"]),jd=[[Oe(["A_gate_n","A_alley_n"]),Oe(["A","A_gate_s","A_gate_n","A_back_e"]),Oe(["A_gate_s","A_alley_s","A_back_e"])],[Oe(["B_gate_n","orchard_1","orchard_2"]),Oe(["B_w_gate","B_sw"]),Oe(["B_gate_e","B_ne","B_se","orchard_2"])],[Oe(["C_w_gateN","C_e_gateN"]),Oe(["C_w_gateS","C_e_gateS","C_w_gateN","C_e_gateN"]),Oe(["canal_under_n","canal_under_s","under_e_n","under_e_s"])],[Oe(["D_n_gate","D_nw","D_w"]),Oe(["D_w","D_n_gate"]),Oe(["D_s","D_se","D_sw"])],[Oe(["E_n_gate","E_n"]),Oe(["E_w_gate","E_s"]),Oe(["E_s","se_4","E_base_n"])]];jd.map(s=>[...new Set(s.flat())]);function Ix(){return $n.map(([s,t])=>({a:Vi[s][0],b:Vi[t][0],ax:Se[s].x,az:Se[s].z,bx:Se[t].x,bz:Se[t].z}))}let ml=null;function Qd(s,t){return s<t?`${s}:${t}`:`${t}:${s}`}function zx(s,t){return Qd(s,t)}function Ux(s,t,e=80){let n=-1,i=e;for(let o=0;o<Se.length;o++){const r=Math.hypot(Se[o].x-s,Se[o].z-t);r<i&&(i=r,n=o)}return n}function ar(s,t,e){const n=Se.length,i=new Array(n).fill(1/0),o=new Array(n).fill(-1),r=new Array(n).fill(!1);i[s]=0;for(let l=0;l<n;l++){let c=-1,h=1/0;for(let d=0;d<n;d++)!r[d]&&i[d]<h&&(h=i[d],c=d);if(c<0||c===t)break;r[c]=!0;for(let d=0;d<$n.length;d++){if(ml&&!ml[d]||e&&e.has(Qd($n[d][0],$n[d][1])))continue;const[u,f]=$n[d],p=u===c?f:f===c?u:-1;if(p<0||r[p])continue;const _=Math.hypot(Se[u].x-Se[f].x,Se[u].z-Se[f].z);i[c]+_<i[p]&&(i[p]=i[c]+_,o[p]=c)}}if(i[t]===1/0)return null;const a=[];for(let l=t;l>=0&&(a.push(l),l!==s);l=o[l]);return a.reverse(),a[0]===s?a:null}function Lh(s,t,e,n){const i=Se.map((o,r)=>({i:r,d:Math.hypot(o.x-s,o.z-t)})).sort((o,r)=>o.d-r.d);for(const o of i){if(o.d>90)break;if(!(o.i===e&&o.d>6&&Se.length>1)&&ar(o.i,e,n))return o.i}return-1}function tu(s,t,e,n,i){const o=Jd[e];if(o===void 0)return[];const r=c=>c.map(h=>({x:Se[h].x,z:Se[h].z}));if(n!==void 0&&n!==o){const c=Lh(s,t,n,i);if(c<0)return[];const h=ar(c,n,i);if(!h)return[];const d=h.indexOf(o);if(d>=0)return r(h.slice(0,d+1));const u=ar(n,o,i);return u?r(h.concat(u.slice(1))):[]}const a=Lh(s,t,o,i);if(a<0)return[];const l=ar(a,o,i);return l?r(l):[]}function eu(s,t){const e=_r(s,t),n=1-Ie(dl*.5,dl+2,e),i=Math.abs(t-_i(s))<2.2&&s>-80?.9:1;return Math.min(Yt(1,.86,n),i)}class Nx{scene;colliders=[];rayExtra=[];mapRects=[];coverPoints=[];explosives=[];insts=[];cloudDefs=[];cloudMesh=null;pointVisuals=[];cloudsHidden=!1;navInvalid=[];treeCount=0;rockCount=0;staticTris=0;constructor(t){this.scene=t,this.validateNav(),this.buildTerrainMesh(),this.buildCanal(),this.buildRail(),this.buildRoads(),this.buildBridge(),this.buildTownA(),this.buildPumpB(),this.buildFreightD(),this.buildYardE(),this.buildBases(),this.buildCoverAndLandmarks(),this.buildVegetation(),this.buildClouds(),this.buildPointVisuals(),this.buildCoverPoints(),this.finalizeInstances()}addBox(t,e,n,i,o,r,a,l={}){if(this.insts.push({kind:"box",x:t,y:n+o/2,z:e,sx:i,sy:o,sz:r,color:a,rotY:l.rotY??0,shadow:l.shadow??!0}),l.collide!==!1){const c=Math.abs(Math.cos(l.rotY??0))*i/2+Math.abs(Math.sin(l.rotY??0))*r/2,h=Math.abs(Math.sin(l.rotY??0))*i/2+Math.abs(Math.cos(l.rotY??0))*r/2;this.colliders.push({kind:"box",minX:t-c,maxX:t+c,maxZ:e+h,minZ:e-h,x:t,z:e,r:Math.max(c,h),minY:n,maxY:n+o,cover:l.cover}),l.rect!==!1&&Math.max(i,r)>=3&&this.mapRects.push({minX:t-c,maxX:t+c,minZ:e-h,maxZ:e+h})}}addCyl(t,e,n,i,o,r,a={}){this.insts.push({kind:"cyl",x:t,y:n+o/2,z:e,sx:i*2,sy:o,sz:i*2,color:r}),a.collide!==!1&&this.colliders.push({kind:"cyl",x:t,z:e,r:i,minX:t-i,maxX:t+i,minZ:e-i,maxZ:e+i,minY:n,maxY:n+o,cover:a.cover})}addCone(t,e,n,i,o,r){this.insts.push({kind:"cone",x:t,y:n+o/2,z:e,sx:i*2,sy:o,sz:i*2,color:r})}sandbag(t,e,n,i,o=!0){o?this.addBox(t,e,n,i,.85,.9,z.sandbag,{cover:"low"}):this.addBox(t,e,n,.9,.85,i,z.sandbag,{cover:"low"})}crate(t,e,n,i=1.2,o=z.wood){this.addBox(t,e,n,i,i,i,o,{cover:"low"})}container(t,e,n,i,o=0){this.addBox(t,e,n,6,2.5,2.4,i,{rotY:o,cover:"high"})}hut(t,e,n,i,o,r,a,l=3){this.addBox(t,e,n,i,l,o,r,{collide:!1}),this.addBox(t,e,n+l,i+.5,.35,o+.5,a,{collide:!1});const c=i/2,h=o/2;this.colliders.push({kind:"box",minX:t-c,maxX:t+c,minZ:e-h,maxZ:e+h,x:t,z:e,r:Math.max(c,h),minY:n,maxY:n+l,cover:"high"}),this.mapRects.push({minX:t-c,maxX:t+c,minZ:e-h,maxZ:e+h})}wall(t,e,n,i,o,r=z.concrete,a=2.2){o?this.addBox(t,e,n,i,a,.5,r,{collide:!0,rect:!1}):this.addBox(t,e,n,.5,a,i,r,{collide:!0,rect:!1})}explosive(t,e,n,i=z.red){const r=new bt(new Ye(.45,.45,1.15,10),new Qt({color:i}));r.position.set(t,n+.58,e),r.castShadow=!0,this.scene.add(r),this.explosives.push({x:t,z:e,y:n+.58,radius:5.5,alive:!0,mesh:r})}validateNav(){const t=new Array($n.length).fill(!0),e=[];for(let n=0;n<$n.length;n++){const[i,o]=$n[n],r=Se[i].x,a=Se[i].z,l=Se[o].x,c=Se[o].z,h=Math.hypot(l-r,c-a),d=Math.max(2,Math.ceil(h/.8)),u=Math.abs(a)<4.6&&Math.abs(c)<4.6&&Math.abs(r)<=16&&Math.abs(l)<=16,f=(g,m)=>u?5:mn(g,m);let p=f(r,a),_="";for(let g=0;g<=d;g++){const m=g/d,x=Yt(r,l,m),y=Yt(a,c,m),v=f(x,y);if(!_s(x,y,1)){_="out@"+Math.round(x)+","+Math.round(y);break}if(g>0&&Math.abs(v-p)/(h/d)>2.6){_="steep@"+Math.round(x)+","+Math.round(y);break}p=v}_&&(t[n]=!1,e.push({edge:`${Vi[i][0]}-${Vi[o][0]}`,reason:_}))}ml=t,this.navInvalid=e}buildTerrainMesh(){const t=us.minX,e=us.maxX,n=us.minZ,i=us.maxZ,o=126,r=82,a=new Jn(e-t,i-n,o,r);a.rotateX(-Math.PI/2);const l=a.attributes.position,c=new Float32Array(l.count*3),h=new St;for(let u=0;u<l.count;u++){const f=l.getX(u)+(t+e)/2,p=l.getZ(u)+(n+i)/2,_=yt(f,p);l.setXYZ(u,f,_,p);const g=_r(f,p),m=Math.abs(p-_i(f));let x=z.grass;g<9.5?x=g<6.6?8156262:10326648:_>10?x=9085788:_<-1.8?x=8359018:m<3.2&&f>-85?x=9077368:_>6.5?x=8239196:f>85&&p>45&&(x=8829274),h.setHex(x);const y=.92+.08*((Math.sin(f*.13)+Math.cos(p*.11))*.5+.5);c[u*3]=h.r*y,c[u*3+1]=h.g*y,c[u*3+2]=h.b*y}a.setAttribute("color",new Je(c,3)),a.computeVertexNormals();const d=new bt(a,new Qt({vertexColors:!0,flatShading:!0}));d.receiveShadow=!0,d.castShadow=!1,this.scene.add(d)}buildCanal(){const t=[],e=[];let n=0;for(let r=-150;r<=158;r+=4){const a=An(r),l=-1.9;if(Math.abs(r)<5.2)t.push(new A(a-4.6,l,r),new A(a+4.6,l,r)),t.push(new A(a-4.6,l,r+4),new A(a+4.6,l,r+4));else{t.push(new A(a-4.6,l,r),new A(a+4.6,l,r));const c=r+4,h=An(c);t.push(new A(h-4.6,l,c),new A(h+4.6,l,c)),e.push(n,n+1,n+2,n+1,n+3,n+2),n+=4}}const i=new we().setFromPoints(t);i.setIndex(e),i.computeVertexNormals();const o=new bt(i,new Qt({color:4830952,transparent:!0,opacity:.82}));o.receiveShadow=!0,this.scene.add(o);for(let r=-140;r<=148;r+=14){if(Math.abs(r)<10)continue;const a=An(r);for(const l of[-1,1]){const c=yt(a+l*8.5,r);this.addBox(a+l*8.2,r,c-.2,.6,1.4,6.5,z.concreteDark,{collide:!1})}}}buildRail(){for(let t=-78;t<=232;t+=3.2){const e=_i(t),n=yt(t,e);if(this.addBox(t,e,n+.02,.25,.12,3,6244920,{collide:!1,shadow:!1}),Math.round(t/3.2)%2===0)for(const i of[-1.25,1.25])this.addBox(t,e+i,n+.1,4,.1,.16,7370109,{collide:!1,shadow:!1})}for(let t=-48;t<=220;t+=56){const e=_i(t)-4.2,n=yt(t,e);this.addBox(t,e,n,.25,4.8,.25,z.metalDark,{collide:!1}),this.addBox(t,e,n+4.4,1.6,.7,.2,3159356,{collide:!1})}}buildRoads(){const t=new Qt({vertexColors:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),e=[],n=[],i=[];let o=0;const r=new St;for(const c of oo){const h=nu(c.pts,4);for(let d=0;d<h.length;d++){const u=h[d],f=h[Math.min(h.length-1,d+1)],p=h[Math.max(0,d-1)],_=f.x-p.x,g=f.z-p.z,m=Math.hypot(_,g)||1,x=-g/m,y=_/m,v=c.width/2;for(const L of[-1,1]){const E=u.x+x*v*L,T=u.z+y*v*L;e.push(E,mn(E,T)+.05,T),r.setHex(c.color??13214571),n.push(r.r,r.g,r.b)}if(d<h.length-1){const L=o+d*2;i.push(L,L+1,L+2,L+1,L+3,L+2)}}o+=h.length*2}const a=new we;a.setAttribute("position",new qt(e,3)),a.setAttribute("color",new qt(n,3)),a.setIndex(i),a.computeVertexNormals();const l=new bt(a,t);l.receiveShadow=!0,this.scene.add(l)}buildBridge(){this.addBox(0,0,5,30,.55,8.6,12077626,{collide:!1});for(const n of[-1,1])this.colliders.push({kind:"box",minX:-15,maxX:15,minZ:n>0?4.1:-4.6,maxZ:n>0?4.6:-4.1,x:0,z:n*4.3,r:4.6,minY:5+.3,maxY:5+1.25,cover:"low"});for(const n of[-1,1]){this.addBox(0,n*4,5+.55,31,.85,.35,11549236,{collide:!1});for(let i=-14;i<=14;i+=4.2)this.addBox(i,n*4,5+.9,.25,1.5,.25,8334630,{collide:!1})}for(const n of[-10,10])for(const i of[-1,1])this.addBox(n,i*3.4,-2.7,1.6,7.3,1.6,z.concreteDark,{collide:!1});this.addBox(0,0,-2.8,28,.25,2.2,9276032,{collide:!1});for(const n of[-1,1])this.addBox(n*16,0,1,3.4,4,7.4,z.concrete,{collide:!1});for(const n of fl.slice(1)){this.addBox(n.x,n.z,n.deckY,3,.35,24,z.woodDark,{collide:!1});for(const i of[-1,1])this.addBox(n.x,n.z+i*10,-2.7,.5,3.4,.5,z.woodDark,{collide:!1})}const e=yt(-20,0);this.hut(-29,-7,e,6,5,z.brick,z.roofRed,3),this.wall(-20,-10.1,e,6.6,!0,z.concreteDark),this.wall(-20,10.1,e,6.6,!0,z.concreteDark),this.sandbag(-28,3.5,yt(-28,3.5),3.6,!1),this.sandbag(27,-4,yt(27,-4),3.4,!0),this.crate(-27,6.2,e,1.2),this.crate(-22,-6,e,1.2,z.containerTeal)}buildTownA(){this.hut(-157,20,yt(-157,20),8.4,6.4,z.brick,z.roofRed),this.hut(-164,37,yt(-164,37),6.8,5.4,14075044,z.roofBlue),this.hut(-131,29.5,yt(-131,29.5),6.4,5.4,14075044,z.roofRed),this.hut(-122,33,yt(-122,33),6,5,z.warehouseWood,z.roofWhite),this.addBox(-136,45,yt(-136,45)+.05,8,.3,5,z.metal,{collide:!1});for(const[t,e]of[[-3.6,-2.1],[3.6,-2.1],[-3.6,2.1],[3.6,2.1]]){const n=yt(-136+t,45+e);this.addBox(-136+t,45+e,n+1.35,.25,2.7,.25,z.woodDark,{collide:!1})}this.crate(-137,45.5,yt(-137,45.5),1.3,z.wood),this.wall(-168,22,yt(-168,22),8,!0,12558970),this.sandbag(-150,36,yt(-150,36),3.8,!1),this.sandbag(-148,40,yt(-148,40),3.2,!1),this.crate(-139,18,yt(-139,18),1.2,z.containerTeal)}buildPumpB(){this.hut(-59,-80,yt(-59,-80),9.4,6.4,z.concrete,z.roofBlue,3.4),this.addBox(-41,-86,yt(-41,-86),1.2,2.4,5.8,z.metalDark,{collide:!1});for(const t of[-1.8,0,1.8])this.addCyl(-41,-86+t,yt(-41,-86),.45,3.6,z.metal);this.addCyl(-43,-70,yt(-43,-70),2,4.4,13620956),this.addCyl(-50,-70,yt(-50,-70),1.6,3.4,14202442),this.wall(-46,-93,yt(-46,-93),4,!0,z.concrete,2),this.sandbag(-55,-78,yt(-55,-78),3.4,!1),this.sandbag(-39,-79,yt(-39,-79),3.2,!1),this.crate(-50,-74,yt(-50,-74),1.25,z.containerTeal),this.crate(-42,-76,yt(-42,-76),1.1,z.wood),this.explosive(-37,-86,yt(-37,-86)),this.explosive(-53,-70,yt(-53,-70));for(let t=0;t<js[1].pts.length-1;t++){const[e,n]=js[1].pts[t],[i,o]=js[1].pts[t+1],r=(e+i)/2,a=(n+o)/2,l=Math.hypot(i-e,o-n);this.addBox(r,a,yt(r,a)-.35,l,.7,2.2,9142379,{collide:!1,rotY:Math.atan2(o-n,i-e)})}}buildFreightD(){this.hut(50,79,yt(50,79),10,6.8,z.warehouseWood,z.roofRed,3.6),this.hut(35,93,yt(35,93),7,5.4,z.brick,z.roofWhite,3.2),this.addBox(43,86.5,yt(43,86.5),18,.8,2.6,z.concrete,{collide:!1}),this.addBox(28,90.5,yt(28,90.5),8,2.6,2.5,3896534,{collide:!0,cover:"high"}),this.addBox(62,88,yt(62,88),8,2.6,2.5,13589068,{collide:!0,cover:"high"}),this.container(52,93,yt(52,93),z.containerTeal,.08),this.crate(40,78,yt(40,78),1.3),this.crate(47,88,yt(47,88),1.2),this.sandbag(36,82,yt(36,82),3.4,!0),this.explosive(58,82,yt(58,82)),this.explosive(30,86,yt(30,86))}buildYardE(){this.hut(160,-16,yt(160,-16),9.5,7,z.concrete,z.roofBlue,3.8),this.hut(127,-36,yt(127,-36),7,5.4,z.warehouseWood,z.roofRed,3.2),this.container(148,-42,yt(148,-42),z.containerBlue,0),this.container(170,-30,yt(170,-30),z.containerRed,.05),this.container(140,-5,yt(140,-5),z.containerTeal,-.04);const t=yt(146,-24);for(const[e,n]of[[-6,-4],[6,-4],[-6,4],[6,4]])this.addBox(146+e,-24+n,yt(146+e,-24+n),.55,9,.55,z.yellow,{collide:!0,rect:!1});this.addBox(146,-24,t+9,14.5,.7,10,z.yellow,{collide:!1}),this.sandbag(154,-8,yt(154,-8),3.4,!1),this.sandbag(164,-34,yt(164,-34),3.2,!1),this.crate(149,-17,yt(149,-17),1.2,z.wood),this.explosive(160,-28,yt(160,-28)),this.explosive(142,-10,yt(142,-10))}buildBases(){for(const[t,e,n]of[[-1,-226,35],[1,230,-35]]){const i=yt(e,n);this.addBox(e,n,i+.05,14,.2,11,10134445,{collide:!1}),this.wall(e+t*8,n,i,12,!1,z.concrete),this.wall(e+t*4,n-6,i,9,!0,z.concrete),this.wall(e+t*4,n+6,i,9,!0,z.concrete);for(const o of[-3,.4,3.4])this.container(e+t*2.5,n+o,i,o<-1?z.containerBlue:o>2?z.containerTeal:z.containerRed,Math.PI/2);this.crate(e-t*4,n+4.6,i,1.2,z.wood)}}buildCoverAndLandmarks(){const t=yt(Be.x,Be.z);for(const[e,n]of[[-2.2,-2.2],[2.2,-2.2],[-2.2,2.2],[2.2,2.2]])this.addBox(Be.x+e,Be.z+n,t,.45,13,.45,9071176,{collide:!0,rect:!1});this.addCyl(Be.x,Be.z,t+12,3.4,5.2,14673902),this.addCone(Be.x,Be.z,t+17.2,3.7,2.8,z.roofRed);for(const[e,n]of[[-34,-12],[-34,12],[34,-12],[34,12],[-60,6],[62,4],[-88,-48],[-90,52],[96,-52],[96,56]]){const i=yt(e,n);Math.abs(e)>70&&n%10===0?this.crate(e,n,i,1.2,z.containerTeal):this.sandbag(e,n,i,3.4,Math.abs(n)>20)}for(const e of pl){const n=yt(e.x,e.z);this.sandbag(e.x-2.5,e.z,n,3.2,!0),this.sandbag(e.x+2.5,e.z+1.5,n,3,!0)}}buildVegetation(){const t=[],e=(p,_,g=1)=>{!_s(p,_,3)||_r(p,_)<12||t.push({x:p,z:_,s:g})};for(let p=-24;p<=18;p+=7)for(let _=-136;_<=-104;_+=7)e(p+Math.sin(p*1.7+_)*1.8,_+Math.cos(_*1.3)*1.8,.95);for(let p=0;p<130;p++){const _=p*2.399%1,g=p*.618%1,m=Yt(-235,238,_),x=Yt(-145,150,g);Math.hypot(m+145,x-25)<26||Math.hypot(m+46,x+80)<24||Math.hypot(m-43,x-84)<26||Math.hypot(m-145,x+23)<26||Math.hypot(m,x)<26||Ox(m,x)<5||e(m,x,.9+p%5*.08)}const n=new Ye(.17,.24,1.8,5),i=new Hi(1.45,3.6,6),o=new Qt({color:z.treeTrunk}),r=new Qt({color:z.treeLeaf}),a=new Ui(n,o,t.length),l=new Ui(i,r,t.length),c=new se,h=new ln,d=new A,u=new A,f=new St;t.forEach((p,_)=>{const g=yt(p.x,p.z);u.set(p.x,g+.9*p.s,p.z),d.set(p.s,p.s,p.s),h.identity(),c.compose(u,h,d),a.setMatrixAt(_,c),u.set(p.x,g+3.2*p.s,p.z),d.set(p.s,p.s,p.s),c.compose(u,h,d),l.setMatrixAt(_,c),f.setHex(_%3===0?z.treeLeaf2:z.treeLeaf),l.setColorAt(_,f)}),a.castShadow=!0,l.castShadow=!0,a.instanceMatrix.needsUpdate=!0,l.instanceMatrix.needsUpdate=!0,l.instanceColor&&(l.instanceColor.needsUpdate=!0),this.scene.add(a,l),this.treeCount=t.length}buildClouds(){const t=new Qt({color:16777215,transparent:!0,opacity:.88});for(let n=0;n<10;n++)this.cloudDefs.push({x:Yt(-230,230,n*.37%1),z:Yt(-140,140,n*.71%1),y:92+n%3*16,speed:1.8+n%4*.5});const e=new Ui(new cn(1,8,6),t,this.cloudDefs.length*4);e.frustumCulled=!1,this.cloudMesh=e,this.scene.add(e),this.syncClouds()}syncClouds(){if(!this.cloudMesh)return;const t=new se,e=new ln,n=new A,i=new A;for(let o=0;o<this.cloudDefs.length;o++){const r=this.cloudDefs[o];for(let a=0;a<4;a++){const l=9+(o+a)%4*3.2;i.set(r.x+a*9-12,r.y+a%2*2.2,r.z+a*4%7),n.set(l,l*.55,l),t.compose(i,e,n),this.cloudMesh.setMatrixAt(o*4+a,t)}}this.cloudMesh.instanceMatrix.needsUpdate=!0}buildPointVisuals(){for(const t of xs){const e=new bt(new Ye(.11,.13,7.2,6),new Qt({color:15132906}));e.position.set(t.x,t.y+3.6,t.z),e.castShadow=!0,this.scene.add(e);const n=new Qt({color:z.neutralFlag,side:De}),i=new bt(new Jn(2.6,1.5),n);i.position.set(t.x+1.35,t.y+6.2,t.z),this.scene.add(i);const o=new Le({color:z.ringNeutral,transparent:!0,opacity:.55,side:De}),r=new bt(new jn(9.1,10,36),o);r.rotation.x=-Math.PI/2,r.position.set(t.x,mn(t.x,t.z)+.12,t.z),t.id==="C"&&(r.position.y=5.12),this.scene.add(r),this.pointVisuals.push({pole:e,flag:i,ring:r,flagMat:n,ringMat:o})}}buildCoverPoints(){for(const t of this.colliders){if(!t.cover)continue;const e=t.kind==="box"?(t.minX+t.maxX)/2:t.x,n=t.kind==="box"?(t.minZ+t.maxZ)/2:t.z,i=t.kind==="box"?(t.maxX-t.minX)/2+1:t.r+.95,o=t.kind==="box"?(t.maxZ-t.minZ)/2+1:t.r+.95;for(const r of[-1,1]){const a=(t.kind==="box",e+r*i),l=n;if(!_s(a,l,1))continue;this.coverPoints.push({x:a,y:mn(a,l),z:l,stance:t.cover==="low"?0:1,coverIdx:-1,nx:r,nz:0});const c=e,h=n+r*o;_s(c,h,1)&&this.coverPoints.push({x:c,y:mn(c,h),z:h,stance:t.cover==="low"?0:1,coverIdx:-1,nx:0,nz:r})}}}finalizeInstances(){if(this.insts.length!==0){for(const t of["box","cyl","cone"]){const e=this.insts.filter(u=>u.kind===t);if(!e.length)continue;const n=t==="box"?new vn(1,1,1):t==="cyl"?new Ye(.5,.5,1,8):new Hi(.5,1,7),i=new Qt({color:16777215}),o=new Ui(n,i,e.length),r=new se,a=new ln,l=new qe,c=new A,h=new A,d=new St;e.forEach((u,f)=>{h.set(u.x,u.y,u.z),l.set(0,u.rotY??0,0),a.setFromEuler(l),c.set(u.sx,u.sy,u.sz),r.compose(h,a,c),o.setMatrixAt(f,r),d.setHex(u.color),o.setColorAt(f,d)}),o.castShadow=!0,o.receiveShadow=!0,o.instanceMatrix.needsUpdate=!0,o.instanceColor&&(o.instanceColor.needsUpdate=!0),this.scene.add(o),this.staticTris+=e.length*(t==="box"?12:t==="cyl"?32:28)}this.insts.length=0}}ground(t,e){return mn(t,e)}support(t,e,n){let i=mn(t,e);const o=ul(t,e);o!==null&&n>4&&o>i&&(i=o);for(const r of this.colliders){if(r.maxY<=i+.02||r.maxY>n+.45)continue;let a=!1;if(r.kind==="box")a=t>=r.minX-.12&&t<=r.maxX+.12&&e>=r.minZ-.12&&e<=r.maxZ+.12;else{const l=t-r.x,c=e-r.z,h=r.r+.12;a=l*l+c*c<=h*h}a&&(i=r.maxY)}return i}resolveCircle(t,e,n){const i=$d(t.x,t.z,n+.2);if(i.moved){const o=i.x-t.x,r=i.z-t.z,a=Math.hypot(o,r)||1;t.x=i.x,t.z=i.z;const l=e.x*(o/a)+e.z*(r/a);l<0&&(e.x-=l*(o/a),e.z-=l*(r/a))}for(let o=0;o<2;o++)for(const r of this.colliders)if(!(t.y+1.55<r.minY||t.y+.45>r.maxY))if(r.kind==="box"){const a=te(t.x,r.minX,r.maxX),l=te(t.z,r.minZ,r.maxZ),c=t.x-a,h=t.z-l,d=c*c+h*h;if(d>=n*n)continue;if(d>1e-8){const u=Math.sqrt(d),f=c/u,p=h/u,_=n-u+.001;t.x+=f*_,t.z+=p*_;const g=e.x*f+e.z*p;g<0&&(e.x-=g*f,e.z-=g*p)}else{const u=t.x-r.minX,f=r.maxX-t.x,p=t.z-r.minZ,_=r.maxZ-t.z,g=Math.min(u,f,p,_);g===u?t.x=r.minX-n-.001:g===f?t.x=r.maxX+n+.001:g===p?t.z=r.minZ-n-.001:t.z=r.maxZ+n+.001}}else{const a=t.x-r.x,l=t.z-r.z,c=r.r+n,h=a*a+l*l;if(h>=c*c)continue;const d=Math.sqrt(h)||1e-4,u=a/d,f=l/d,p=c-d+.001;t.x+=u*p,t.z+=f*p;const _=e.x*u+e.z*f;_<0&&(e.x-=_*u,e.z-=_*f)}}isBlocked(t,e,n,i){for(const o of this.colliders)if(!(i+1.55<o.minY||i+.45>o.maxY))if(o.kind==="box"){if(t>o.minX-n&&t<o.maxX+n&&e>o.minZ-n&&e<o.maxZ+n)return!0}else{const r=t-o.x,a=e-o.z,l=o.r+n;if(r*r+a*a<l*l)return!0}return!1}raycast(t,e,n){let i=null,o=n;for(const l of this.colliders){const c=hl(t,e,l,o);c&&c.t<o&&(o=c.t,i=l.cover?{...c,cover:l.cover}:c)}const r=1.1;let a=0;for(let l=r;l<=o+r;l+=r){const c=Math.min(l,o),h=t.x+e.x*c,d=t.y+e.y*c,u=t.z+e.z*c,f=mn(h,u);if(d<=f){const p=t.x+e.x*a,_=t.y+e.y*a,g=t.z+e.z*a;if(_>mn(p,g)||c===r){c<o&&(o=c,i={t:c,nx:0,ny:1,nz:0});break}}if(a=c,c>=o)break}return i}blockedLOS(t,e){const n=e.x-t.x,i=e.y-t.y,o=e.z-t.z,r=Math.hypot(n,i,o);if(r<.01)return!1;const a=new A(n/r,i/r,o/r),l=this.raycast(t,a,r-.5);return l!==null&&l.t<r-.5}getPathToPoint(t,e,n,i,o){return tu(t,e,n,i,o)}mudSlow(t,e){return eu(t,e)}setCloudsHidden(t){this.cloudsHidden=t,this.cloudMesh&&(this.cloudMesh.visible=!t)}update(t,e=.016){if(this.cloudDefs.length){let n=!1;for(const i of this.cloudDefs)i.x+=i.speed*e,i.x>280&&(i.x=-280),n=!0;n&&this.cloudMesh&&this.cloudMesh.visible&&this.syncClouds()}for(let n=0;n<this.pointVisuals.length;n++){const i=this.pointVisuals[n];i.flag.rotation.y=Math.sin(t*1.8+n)*.25;const o=n===2?5.12:mn(i.ring.position.x,i.ring.position.z)+.12;i.ring.position.y=o}}setPointVisual(t,e,n,i,o){const r=this.pointVisuals[t];if(!r)return;const a=e>.999?lt:e<-.999?It:null,l=a===lt?Fx:a===It?Bx:z.neutralFlag;r.flagMat.color.setHex(l),i?(r.ringMat.color.setHex(16765503),r.ringMat.opacity=.55+.35*Math.sin(o*8)):(r.ringMat.color.setHex(n===lt?6529279:n===It?16747136:z.ringNeutral),r.ringMat.opacity=.5),r.ring.scale.setScalar(i?1.02+.02*Math.sin(o*6):1)}navAudit(){const t=[];for(const e of Ix())for(const n of[.12,.5,.88]){const i=e.ax+(e.bx-e.ax)*n,o=e.az+(e.bz-e.az)*n,r=ul(i,o)??mn(i,o);let a=this.isBlocked(i,o,.38,r);if(!a){for(const l of this.mapRects)if(i>l.minX-.35&&i<l.maxX+.35&&o>l.minZ-.35&&o<l.maxZ+.35){a=!0;break}}if(a){t.push({a:e.a,b:e.b,x:Math.round(i*10)/10,z:Math.round(o*10)/10,t:n});break}}return t}debugInfo(){return{map:"ridge",name:"断岭边境",towerTopY:Be.baseY+Be.height,towerAntennaTopY:Be.baseY+Be.height+Be.antenna+.7,towerPos:[Be.x,Be.z],hillTopY:Math.round(yt(-46,-80)*10)/10,cloudsVisible:!this.cloudsHidden,clouds:this.cloudDefs.length,trees:this.treeCount,rocks:this.rockCount,staticTris:this.staticTris,roads:oo.length,roadMesh:!0,navNodes:Se.length,navEdges:$n.length,navEdgesInvalid:this.navInvalid.length,navInvalid:this.navInvalid,coverPoints:this.coverPoints.length,coverHigh:this.coverPoints.filter(t=>t.stance===1).length,coverLow:this.coverPoints.filter(t=>t.stance===0).length,fords:Kd,trenches:js.length,mounds:pl,bridges:fl,waterY:-1.9,roadsInfo:oo,staticMeshTris:this.staticTris,playPoly:ke.length,playBounds:us,points:xs,bases:[Li.W,Li.E],explosives:this.explosives.length,teamSizeDefault:24,isRidge:!0,streamSpan:null,streamSamples:[]}}}const Fx=z.blueFlag,Bx=z.redFlag;function nu(s,t=4){const e=[];if(s.length<2)return e;const n=[];for(let i=0;i<s.length-1;i++){const o=s[Math.max(0,i-1)],r=s[i],a=s[i+1],l=s[Math.min(s.length-1,i+2)],c=Math.hypot(a[0]-r[0],a[1]-r[1]),h=Math.max(2,Math.ceil(c/t));for(let d=0;d<h;d++){const u=d/h,f=u*u,p=f*u,_=.5*(2*r[0]+(-o[0]+a[0])*u+(2*o[0]-5*r[0]+4*a[0]-l[0])*f+(-o[0]+3*r[0]-3*a[0]+l[0])*p),g=.5*(2*r[1]+(-o[1]+a[1])*u+(2*o[1]-5*r[1]+4*a[1]-l[1])*f+(-o[1]+3*r[1]-3*a[1]+l[1])*p);n.push({x:_,z:g})}}return n.push({x:s[s.length-1][0],z:s[s.length-1][1]}),n}function Ox(s,t){let e=1/0;for(const n of oo)for(let i=0;i<n.pts.length-1;i++)e=Math.min(e,Zd(s,t,n.pts[i][0],n.pts[i][1],n.pts[i+1][0],n.pts[i+1][1]));return e}const vr=[{lane:1,targetHint:"center",startDelay:0,name:"先锋队"},{lane:0,targetHint:"north",startDelay:1.4,name:"北线队"},{lane:2,targetHint:"south",startDelay:2.6,name:"南线队"}],U={id:"valley",name:"玩具边境 v3",points:xe,initialControl:kd,pointNode:Vl,homeBase:gi,teamHome:[gi.W,gi.E],swapped:!1,deployHome:mr,deployVanguard:gr,vanguardRally:[{x:-150,z:-28},{x:150,z:-24}],entryLanes:Jl,navNodes:Xd,groundHeight:io,terrainHeight:Mt,bridgeSurface:bs,inBounds:qn,clampToPoly:Yl,getPathToPoint:jl,mudSlow:()=>1,nearestNav:Yd,edgeKey:Kl,features:{roads:fo,bridges:Ni,fords:ho,trenches:uo,mounds:Tr,playPoly:Xe,bounds:Gl,tower:Pn,sampleSmooth:Ar,streamZ:Ae},scale:{k:.82,cx:0,cz:0,size:420},teamSizeDefault:12,squadPlan:(s,t)=>vr[Math.min(t,vr.length-1)],pointLabel:s=>{if(s===mr)return"西关基地";if(s===gr)return"与前锋同行（安全集结点）";const t=xe[s];return t?`${t.id} ${t.desc}`:""}},Ih=[{lane:1,targetHint:"center",startDelay:0,name:"桥头先锋组"},{lane:1,targetHint:"center",startDelay:.8,name:"桥东支援组"},{lane:0,targetHint:"north",startDelay:1.2,name:"北坡组"},{lane:2,targetHint:"south",startDelay:1.8,name:"南渠组"},{lane:1,targetHint:"support",startDelay:2.4,name:"机动增援组"},{lane:0,targetHint:"rear",startDelay:1,name:"守路接应组"}];function iu(s,t=!1){if(s==="valley"){U.id="valley",U.name="玩具边境 v3",U.swapped=!1,U.teamHome=[gi.W,gi.E],U.points=xe,U.initialControl=kd,U.pointNode=Vl,U.homeBase=gi,U.deployHome=mr,U.deployVanguard=gr,U.vanguardRally=[{x:-150,z:-28},{x:150,z:-24}],U.entryLanes=Jl,U.navNodes=Xd,U.groundHeight=io,U.terrainHeight=Mt,U.bridgeSurface=bs,U.inBounds=qn,U.clampToPoly=Yl,U.getPathToPoint=jl,U.mudSlow=()=>1,U.nearestNav=Yd,U.edgeKey=Kl,U.features={roads:fo,bridges:Ni,fords:ho,trenches:uo,mounds:Tr,playPoly:Xe,bounds:Gl,tower:Pn,sampleSmooth:Ar,streamZ:Ae},U.scale={k:.82,cx:0,cz:0,size:420},U.teamSizeDefault=12,U.squadPlan=(e,n)=>vr[Math.min(n,vr.length-1)],U.pointLabel=e=>{if(e===mr)return"西关基地";if(e===gr)return"与前锋同行（安全集结点）";const n=xe[e];return n?`${n.id} ${n.desc}`:""};return}U.id="ridge",U.name="断岭边境",U.swapped=t,U.points=xs,U.initialControl=t?Dh.map(e=>-e):Dh,U.pointNode=Jd,U.homeBase=Li,U.deployHome=xs.length,U.deployVanguard=xs.length+1,U.teamHome=t?[Li.E,Li.W]:[Li.W,Li.E],U.vanguardRally=t?[{...Ko[1]},{...Ko[0]}]:[{...Ko[0]},{...Ko[1]}],U.entryLanes=jd,U.navNodes=Lx.map(([,e,n])=>({x:e,z:n})),U.groundHeight=mn,U.terrainHeight=yt,U.bridgeSurface=ul,U.inBounds=_s,U.clampToPoly=$d,U.getPathToPoint=tu,U.mudSlow=eu,U.nearestNav=Ux,U.edgeKey=zx,U.features={roads:oo,bridges:fl,fords:Kd,trenches:js,mounds:pl,playPoly:ke,bounds:us,tower:Be,sampleSmooth:nu,streamZ:e=>_i(e)-84+150},U.scale={k:.66,cx:0,cz:4,size:420},U.teamSizeDefault=24,U.squadPlan=(e,n)=>{const i=Ih[Math.min(n,Ih.length-1)],o=(U.teamHome[e]?.x??0)<0;return n===2?{...i,startDelay:o?19:0}:n===3?{...i,startDelay:o?0:8.4}:i},U.pointLabel=e=>{if(e===U.deployHome)return U.swapped?"东岸基地":"西岸基地";if(e===U.deployVanguard)return"与前锋同行（安全集结点）";const n=xs[e];return n?`${n.id} ${n.desc}`:""}}iu("valley");const en={rifle:{id:"rifle",name:"玩具全自动步枪",short:"步枪",auto:!0,damage:26,headMult:2.2,fireInterval:.1,magSize:30,reloadTime:1.8,spreadHip:.034,spreadAds:.004,recoil:.0105,adsFov:38,range:150,falloffStart:25,falloffEnd:65,falloffMin:.73,sfx:"rifle",tracerColor:16769658,tracerSpeed:330},pistol:{id:"pistol",name:"快切手枪",short:"手枪",auto:!1,damage:34,headMult:2.2,fireInterval:.2,magSize:12,reloadTime:1.35,spreadHip:.026,spreadAds:.006,recoil:.02,adsFov:45,range:110,falloffStart:14,falloffEnd:34,falloffMin:.65,sfx:"pistol",tracerColor:16773552,tracerSpeed:260}},kx=16751210,Hx=new A(0,0,1),di=new A,gl=new A;class Vx{tracers=[];particles=[];flashes=[];tracerCursor=0;particleCursor=0;boxGeo=new vn(1,1,1);sphereGeo=new cn(1,10,8);ringGeo;constructor(t){this.ringGeo=new jn(.82,1,36),this.ringGeo.rotateX(-Math.PI/2);for(let e=0;e<Xs;e++){const n=new Le({color:16769658,transparent:!0,opacity:1,blending:dr,depthWrite:!1}),i=new bt(this.boxGeo,n);i.visible=!1,i.frustumCulled=!1,t.add(i),this.tracers.push({mesh:i,mat:n,active:!1,start:new A,dir:new A(0,0,-1),dist:0,t:0,speed:300,len:7,life:.12,width:.08})}for(let e=0;e<vh;e++){const n=new Le({color:16777215,transparent:!0,opacity:1,depthWrite:!1}),i=new bt(this.boxGeo,n);i.visible=!1,t.add(i),this.particles.push({mesh:i,mat:n,active:!1,vel:new A,life:0,maxLife:1,gravity:16,size:.1,spin:0,rot:new qe})}for(let e=0;e<24;e++){const n=e%3===2,i=new Le({color:16753722,transparent:!0,opacity:0,blending:dr,depthWrite:!1,side:De}),o=new bt(n?this.ringGeo:this.sphereGeo,i);o.visible=!1,t.add(o),this.flashes.push({mesh:o,mat:i,active:!1,t:0,dur:.35,from:.5,to:4,follow:null})}}spawnTracer(t,e,n,i=320,o=.08){di.subVectors(e,t);const r=di.length();if(r<1.2)return;di.multiplyScalar(1/r);let a=null;for(let l=0;l<Xs;l++){const c=this.tracers[(this.tracerCursor+l)%Xs];if(!c.active){a=c,this.tracerCursor=(this.tracerCursor+l+1)%Xs;break}}a||(a=this.tracers[this.tracerCursor],this.tracerCursor=(this.tracerCursor+1)%Xs),a.active=!0,a.start.copy(t),a.dir.copy(di),a.dist=r,a.t=0,a.speed=i,a.len=Math.min(11,Math.max(4,r*.42)),a.life=(r+a.len)/i+.02,a.width=o,a.mat.color.setHex(n),a.mat.opacity=1,a.mesh.visible=!0,a.mesh.quaternion.setFromUnitVectors(Hx,di),a.mesh.scale.set(o,o,1),a.mesh.position.copy(t)}spawnBurst(t,e,n,i,o,r,a=16,l){for(let c=0;c<n;c++){const h=this.particles[this.particleCursor];this.particleCursor=(this.particleCursor+1)%vh,h.active=!0,h.mat.color.setHex(e),h.mat.opacity=1,h.mesh.visible=!0,h.mesh.position.copy(t);const d=Math.random()*Math.PI*2,u=Math.random();h.vel.set(Math.cos(d)*i*(.4+Math.random()*.6),u*i*.9,Math.sin(d)*i*(.4+Math.random()*.6)),l&&h.vel.addScaledVector(l,.6),h.life=r*(.6+Math.random()*.5),h.maxLife=h.life,h.gravity=a,h.size=o*(.6+Math.random()*.7),h.spin=Ft(-8,8),h.rot.set(Math.random()*3,Math.random()*3,Math.random()*3),h.mesh.scale.setScalar(h.size),h.mesh.rotation.copy(h.rot)}}spawnExplosion(t,e){const n=this.getFlash();n&&(n.active=!0,n.t=0,n.dur=.22,n.from=.45,n.to=e*.24,n.follow=t,n.mesh.visible=!0,n.mesh.position.copy(t),n.mesh.scale.setScalar(n.from),n.mat.color.setHex(16742938),n.mat.opacity=.92);const i=this.getFlash();i&&(i.active=!0,i.t=0,i.dur=.13,i.from=.35,i.to=e*.15,i.follow=t,i.mesh.visible=!0,i.mesh.position.copy(t),i.mesh.scale.setScalar(i.from),i.mat.color.setHex(16775126),i.mat.opacity=1);const o=this.getFlash();o&&(o.active=!0,o.t=0,o.dur=.28,o.from=.6,o.to=e*.56,o.follow=t,o.mesh.visible=!0,o.mesh.position.set(t.x,t.y-.15,t.z),o.mesh.scale.setScalar(o.from),o.mat.color.setHex(13218954),o.mat.opacity=.42),this.spawnBurst(t,16762941,16,12.5,.15,.65,22),this.spawnBurst(t,16739098,12,8.5,.24,.52,14);const r=t.clone();r.y+=.65,this.spawnBurst(r,3882306,14,3.8,.72,1.85,-1.8),this.spawnBurst(r,7304316,10,4.6,.58,1.5,-1.2),this.spawnBurst(t,z.woodDark,10,8.5,.16,.95,24)}getFlash(){for(const t of this.flashes)if(!t.active)return t;return null}update(t){for(const e of this.tracers){if(!e.active)continue;e.t+=t;const n=e.t*e.speed,i=Math.min(n,e.dist),o=Math.max(0,n-e.len);if(i-o<.08||e.t>e.life){e.active=!1,e.mesh.visible=!1;continue}gl.copy(e.start).addScaledVector(e.dir,(i+o)*.5),e.mesh.position.copy(gl),e.mesh.scale.set(e.width,e.width,i-o),e.mat.opacity=Math.min(1,(e.life-e.t)/.035)}for(const e of this.particles)if(e.active){if(e.life-=t,e.life<=0){e.active=!1,e.mesh.visible=!1;continue}e.vel.y-=e.gravity*t,e.mesh.position.addScaledVector(e.vel,t),e.mesh.rotation.x+=e.spin*t,e.mesh.rotation.y+=e.spin*.7*t,e.mat.opacity=Math.min(1,e.life/(e.maxLife*.55))}for(const e of this.flashes){if(!e.active)continue;e.t+=t;const n=e.t/e.dur;if(n>=1){e.active=!1,e.mesh.visible=!1;continue}const i=1-(1-n)*(1-n);e.mesh.scale.setScalar(e.from+(e.to-e.from)*i),e.mat.opacity=(1-n)*(1-n)*.95,e.follow&&e.mesh.geometry===this.sphereGeo&&e.mesh.position.copy(e.follow)}}clear(){for(const t of this.tracers)t.active=!1,t.mesh.visible=!1;for(const t of this.particles)t.active=!1,t.mesh.visible=!1;for(const t of this.flashes)t.active=!1,t.mesh.visible=!1}activeCount(){let t=0;for(const e of this.tracers)e.active&&t++;for(const e of this.particles)e.active&&t++;for(const e of this.flashes)e.active&&t++;return t}}const zh=1.7,Gx=20;class Wx{pool=[];sphereGeo=new cn(1,8,6);constructor(t){for(let e=0;e<16;e++){const n=new Qt({color:4152634,flatShading:!0}),i=new bt(this.sphereGeo,n);i.scale.set(.16,.19,.16),i.castShadow=!0,i.visible=!1;const o=new bt(new Ye(.05,.05,.08,6),new Qt({color:10134961}));o.position.y=1.04,i.add(o),t.add(i),this.pool.push({mesh:i,mat:n,active:!1,pos:new A,vel:new A,fuse:0,fuseMax:zh,team:0,ownerIsPlayer:!1,ownerId:-1,spin:0,scaleBase:1})}}acquire(){for(const t of this.pool)if(!t.active)return t;return null}launch(t,e,n,i,o,r,a,l,c){t.active=!0,t.pos.copy(e),t.vel.set(n,i,o),t.fuse=c,t.fuseMax=c,t.team=r,t.ownerIsPlayer=a,t.ownerId=l,t.spin=Ft(6,12),t.mat.color.setHex(4152634),t.mesh.visible=!0,t.mesh.position.copy(e),t.mesh.scale.set(.16,.19,.16)}throwGrenade(t,e,n,i,o=-1){const r=this.acquire();return r?(this.launch(r,t,e.x*15.5,e.y*15.5+6,e.z*15.5,n,i,o,zh),!0):!1}lob(t,e,n,i,o,r,a,l=1.7){const c=this.acquire();return c?(this.launch(c,t,e,n,i,o,r,a,l),!0):!1}update(t,e,n,i){for(const o of this.pool){if(!o.active)continue;o.fuse-=t;const r=o.pos.x,a=o.pos.y,l=o.pos.z;o.vel.y-=Gx*t;const c=o.pos.x+o.vel.x*t,h=o.pos.y+o.vel.y*t,d=o.pos.z+o.vel.z*t;di.set(c-r,h-a,d-l);const u=di.length(),f=di.multiplyScalar(1/(u||1)),p=e.raycast(gl.set(r,a,l),f,u+.16);if(p&&p.t<=u+.16){o.pos.set(r+f.x*Math.max(0,p.t-.17),a+f.y*Math.max(0,p.t-.17),l+f.z*Math.max(0,p.t-.17));const g=o.vel.x*p.nx+o.vel.y*p.ny+o.vel.z*p.nz;if(g<0){const m=-1.3599999999999999*g;o.vel.x+=m*p.nx,o.vel.y+=m*p.ny,o.vel.z+=m*p.nz}o.vel.x*=.74,o.vel.z*=.74,Math.abs(g)>2.2&&i?.(o.pos)}else o.pos.set(c,h,d);const _=e.support(o.pos.x,o.pos.z,o.pos.y)+.17;if(o.pos.y<=_+.02){const g=Math.exp(-3.2*t);o.vel.x*=g,o.vel.z*=g,o.pos.y<_&&(o.pos.y=_,o.vel.y<0&&(o.vel.y=-o.vel.y*.25))}if(!U.inBounds(o.pos.x,o.pos.z,.5)){const g=U.clampToPoly(o.pos.x,o.pos.z,.8);o.pos.x=g.x,o.pos.z=g.z,o.vel.x*=-.4,o.vel.z*=-.4}if(o.mesh.position.copy(o.pos),o.mesh.rotation.x+=o.spin*t,o.mesh.rotation.z+=o.spin*.6*t,o.fuse<.75){const g=Math.sin(o.fuse*42)>0;o.mat.color.setHex(g?16765503:15091517)}o.fuse<=0&&(n(o.pos.clone(),o.team,o.ownerIsPlayer,o.ownerId),o.active=!1,o.mesh.visible=!1)}}clear(){for(const t of this.pool)t.active=!1,t.mesh.visible=!1}activeCount(){let t=0;for(const e of this.pool)e.active&&t++;return t}}class yr{ctx=null;master=null;noiseBuf=null;lastAt={};muted=!1;static MASTER_GAIN=.5;init(){if(this.ctx){this.resume();return}const t=window.AudioContext||window.webkitAudioContext;if(!t)return;const e=new t;this.ctx=e;const n=e.createGain();n.gain.value=this.muted?0:yr.MASTER_GAIN,n.connect(e.destination),this.master=n;const i=Math.floor(e.sampleRate*1.2),o=e.createBuffer(1,i,e.sampleRate),r=o.getChannelData(0);for(let a=0;a<i;a++)r[a]=Math.random()*2-1;this.noiseBuf=o}resume(){this.ctx&&this.ctx.state==="suspended"&&this.ctx.resume().catch(()=>{})}setMuted(t){this.muted=t,this.master&&this.ctx&&this.master.gain.setTargetAtTime(t?0:yr.MASTER_GAIN,this.ctx.currentTime,.02)}toggleMute(){return this.setMuted(!this.muted),this.muted}ready(t,e){if(!this.ctx||!this.master||!this.noiseBuf||this.ctx.state==="suspended")return!1;const n=performance.now(),i=this.lastAt[t];return i!==void 0&&n-i<e?!1:(this.lastAt[t]=n,!0)}panNode(t){const e=this.ctx;if(typeof e.createStereoPanner=="function"){const n=e.createStereoPanner();return n.pan.value=te(t,-1,1),n.connect(this.master),n}return this.master}noiseBurst(t,e,n,i,o,r,a,l=0){const c=this.ctx,h=c.createBufferSource();h.buffer=this.noiseBuf,h.loop=!0,h.playbackRate.value=.8+Math.random()*.4;const d=c.createBiquadFilter();d.type=i,d.frequency.setValueAtTime(o,t),a!==void 0&&d.frequency.exponentialRampToValueAtTime(Math.max(30,a),t+e),d.Q.value=r;const u=c.createGain();u.gain.setValueAtTime(1e-4,t),u.gain.exponentialRampToValueAtTime(Math.max(3e-4,n),t+.005),u.gain.exponentialRampToValueAtTime(1e-4,t+e),h.connect(d),d.connect(u),u.connect(this.panNode(l)),h.start(t,Math.random()*.8),h.stop(t+e+.04)}tone(t,e,n,i,o,r,a=0){const l=this.ctx,c=l.createOscillator();c.type=e,c.frequency.setValueAtTime(n,t),i!==null&&c.frequency.exponentialRampToValueAtTime(Math.max(20,i),t+o);const h=l.createGain();h.gain.setValueAtTime(1e-4,t),h.gain.exponentialRampToValueAtTime(Math.max(3e-4,r),t+.006),h.gain.exponentialRampToValueAtTime(1e-4,t+o),c.connect(h),h.connect(this.panNode(a)),c.start(t),c.stop(t+o+.04)}t0(){return this.ctx.currentTime+.005}shoot(t,e=0,n=0){if(t==="ai"){if(!this.ready("ai",52))return;const o=1/(1+e*.062);if(o<.06)return;const r=this.t0();this.noiseBurst(r,.075,.32*o,"bandpass",1150,.8,480,n),this.tone(r,"square",130+Math.random()*30,52,.055,.16*o,n);return}if(!this.ready("gun",18))return;const i=this.t0();t==="rifle"?(this.noiseBurst(i,.085,.42,"bandpass",1900+Math.random()*300,.7,650),this.noiseBurst(i,.028,.26,"highpass",3400,.6),this.tone(i,"square",165+Math.random()*25,56,.07,.24)):(this.noiseBurst(i,.1,.46,"bandpass",2500+Math.random()*300,.8,800),this.noiseBurst(i,.03,.3,"highpass",4e3,.6),this.tone(i,"square",230+Math.random()*20,70,.065,.28))}reload(t){if(!this.ready("reload",100))return;const e=this.t0();this.noiseBurst(e,.035,.3,"bandpass",2300,1.2),this.tone(e,"square",330,190,.045,.12);const n=e+Math.max(.15,t-.42);this.noiseBurst(n,.045,.34,"bandpass",1700,1.3);const i=e+Math.max(.25,t-.08);this.noiseBurst(i,.04,.4,"bandpass",2900,1.4),this.tone(i,"triangle",520,760,.07,.16)}click(){if(!this.ready("click",30))return;const t=this.t0();this.noiseBurst(t,.03,.25,"bandpass",2e3,1)}explosion(t=0,e=0){if(!this.ready("boom",45))return;const n=1/(1+t*.032),i=this.t0();this.noiseBurst(i,.72,.85*n,"lowpass",950,.9,85,e),this.tone(i,"sine",125,30,.55,.72*n,e),this.noiseBurst(i,.07,.5*n,"highpass",2200,.5,void 0,e)}helmetDing(t=0,e=0,n=!1){if(!this.ready("ding",36))return;const i=1/(1+t*.085);if(i<.05)return;const o=n?1.25:1,r=this.t0();this.tone(r,"sine",1480*o,1640*o,.34,.4*i,e),this.tone(r,"sine",2790*o,2900*o,.24,.2*i,e),this.tone(r,"triangle",3940*o,4020*o,.15,.11*i,e),this.noiseBurst(r,.022,.28*i,"highpass",5200,.7,void 0,e)}hit(t){if(!this.ready("hit",24))return;const e=this.t0();t?(this.tone(e,"triangle",1850,2100,.06,.22),this.noiseBurst(e,.03,.3,"highpass",4200,.8)):(this.tone(e,"square",1050,720,.032,.11),this.noiseBurst(e,.025,.18,"bandpass",1800,1))}hurt(){if(!this.ready("hurt",70))return;const t=this.t0();this.noiseBurst(t,.14,.42,"lowpass",480,.8),this.tone(t,"sine",120,58,.18,.38)}capture(){if(!this.ready("cap",120))return;const t=this.t0();this.tone(t,"triangle",659.25,null,.24,.3),this.tone(t,"sine",1318.5,null,.2,.08),this.tone(t+.17,"triangle",880,null,.34,.32),this.tone(t+.17,"sine",1760,null,.26,.08)}captureEnemy(){if(!this.ready("cap",120))return;const t=this.t0();this.tone(t,"triangle",392,null,.22,.22),this.tone(t+.16,"triangle",293.66,null,.34,.24)}captureTick(t){if(!this.ready("ctick",260))return;const e=this.t0();this.tone(e,"sine",t?560:460,t?660:380,.05,.06)}spot(){if(!this.ready("spot",120))return;const t=this.t0();this.tone(t,"square",1180,1320,.05,.14),this.tone(t+.075,"square",1560,1880,.07,.15)}throwWhoosh(){if(!this.ready("throw",60))return;const t=this.t0();this.noiseBurst(t,.2,.26,"bandpass",750,1.4,2300)}fuseTick(t=!1){if(!this.ready("fuse",t?60:110))return;const e=this.t0();this.tone(e,"square",t?1900:1450,t?2100:1500,.035,t?.2:.13),this.noiseBurst(e,.018,t?.16:.1,"highpass",3600,.8)}bounce(){if(!this.ready("bounce",55))return;const t=this.t0();this.tone(t,"triangle",190,90,.05,.13),this.noiseBurst(t,.035,.2,"bandpass",900,.9)}deploy(){if(!this.ready("deploy",200))return;const t=this.t0();this.noiseBurst(t,.6,.2,"bandpass",1500,.8,380)}land(){if(!this.ready("land",120))return;const t=this.t0();this.noiseBurst(t,.13,.5,"lowpass",320,.8),this.tone(t,"sine",96,44,.16,.42)}ui(){if(!this.ready("ui",40))return;const t=this.t0();this.tone(t,"triangle",720,920,.07,.2)}sting(t){if(!this.ready("sting",400))return;const e=this.t0();t?[523.25,659.25,783.99,1046.5].forEach((i,o)=>{this.tone(e+o*.13,"triangle",i,null,.32,.26),this.tone(e+o*.13,"sine",i*2,null,.24,.07)}):[392,349.23,293.66,220].forEach((i,o)=>{this.tone(e+o*.19,"sawtooth",i,null,.3,.12),this.tone(e+o*.19,"triangle",i/2,null,.34,.16)})}}const fe=new vn(1,1,1),Uh=new cn(1,8,6),ua=new cn(1,7,5),mo=new Ye(1,1,1,8),Nh=new Er(.125,.55,3,6),Fh=new Er(.095,.42,3,6),Xx=new cn(.35,10,6,0,Math.PI*2,0,Math.PI*.56),Yx=new Ye(.37,.41,.07,10),su=new Hl(.16,0),qx=new cn(2.7,10,5,0,Math.PI*2,0,Math.PI*.5),Zx=new cn(2.35,10,4,0,Math.PI*2,0,Math.PI*.44),$x=z.gunMetal,Bh=3949132,on=3093564,Oh=z.gunWood,kh=3817287,Hh=7653375,Kx=9062970,fa=new se,Vh=new Ht,Gh=new A,Wh=new ln,Xh=new A,Yh=new qe,li=new A,Jo=new St,qh=new WeakMap;function Jx(s){let t=qh.get(s);if(!t){const e=s.index?s.toNonIndexed():s;t={p:e.attributes.position.array,n:e.attributes.normal.array},qh.set(s,t)}return t}function ro(s){const t=[],e=[],n=[];for(const o of s){const{p:r,n:a}=Jx(o.geo);Gh.set(o.x??0,o.y??0,o.z??0),Yh.set(o.rx??0,o.ry??0,o.rz??0),Wh.setFromEuler(Yh),Xh.set(o.sx??1,o.sy??1,o.sz??1),fa.compose(Gh,Wh,Xh),Vh.getNormalMatrix(fa),Jo.setHex(o.color);for(let l=0;l<r.length;l+=3)li.set(r[l],r[l+1],r[l+2]).applyMatrix4(fa),t.push(li.x,li.y,li.z),li.set(a[l],a[l+1],a[l+2]).applyMatrix3(Vh).normalize(),e.push(li.x,li.y,li.z),n.push(Jo.r,Jo.g,Jo.b)}const i=new we;return i.setAttribute("position",new qt(t,3)),i.setAttribute("normal",new qt(e,3)),i.setAttribute("color",new qt(n,3)),i.computeBoundingSphere(),i}function ao(s){const t=new Qt({vertexColors:!0,flatShading:!0});return s&&s.push(t),t}function ou(s,t){const e=new Me,n=ro([{geo:fe,color:Bh,sx:.12,sy:.16,sz:.68,z:.06},{geo:mo,color:on,sx:.036,sy:.56,sz:.036,y:.02,z:.66,rx:Math.PI/2},{geo:fe,color:Oh,sx:.1,sy:.12,sz:.36,y:-.005,z:.44},{geo:fe,color:Oh,sx:.11,sy:.17,sz:.36,y:-.03,z:-.44},{geo:fe,color:on,sx:.085,sy:.3,sz:.15,y:-.2,z:.08,rx:.28},{geo:fe,color:on,sx:.085,sy:.22,sz:.11,y:-.17,z:-.14,rx:-.32},{geo:fe,color:on,sx:.018,sy:.07,sz:.035,y:.095,z:.88},{geo:fe,color:on,sx:.016,sy:.052,sz:.04,x:-.032,y:.104,z:-.045},{geo:fe,color:on,sx:.016,sy:.052,sz:.04,x:.032,y:.104,z:-.045}]),i=new bt(n,ao(s));i.castShadow=!0,e.add(i);const o=new bt(ro([{geo:mo,color:Bh,sx:.055,sy:.2,sz:.055,y:.17,z:.06,rx:Math.PI/2}]),ao(s));o.castShadow=!0,e.add(o);const r=new bt(ro([{geo:fe,color:on,sx:.055,sy:.08,sz:.2,y:.12,z:.05}]),ao(s));r.castShadow=!0,e.add(r);const a=new Te;a.position.set(0,.02,.96),e.add(a);const l=new Le({color:16769658,transparent:!0,opacity:.95,depthWrite:!1});t.push(l);const c=new bt(su,l);return c.position.copy(a.position),c.visible=!1,e.add(c),{group:e,muzzle:a,flash:c,scope:o,sightBlock:r}}function ru(s,t){const e=new Me,n=ro([{geo:fe,color:$x,sx:.1,sy:.15,sz:.42,y:.02,z:.12},{geo:fe,color:on,sx:.09,sy:.26,sz:.13,y:-.16,z:-.02,rx:-.25},{geo:mo,color:on,sx:.04,sy:.14,sz:.04,y:.03,z:.38,rx:Math.PI/2},{geo:fe,color:on,sx:.016,sy:.03,sz:.03,y:.1,z:.28},{geo:fe,color:on,sx:.014,sy:.024,sz:.03,x:-.03,y:.103,z:-.06},{geo:fe,color:on,sx:.014,sy:.024,sz:.03,x:.03,y:.103,z:-.06}]),i=new bt(n,ao(s));i.castShadow=!0,e.add(i);const o=new Te;o.position.set(0,.03,.48),e.add(o);const r=new Le({color:16769658,transparent:!0,opacity:.95,depthWrite:!1});t.push(r);const a=new bt(su,r);return a.position.copy(o.position),a.scale.setScalar(.7),a.visible=!1,e.add(a),{group:e,muzzle:o,flash:a}}function jx(s,t="rifle",e=Math.random()*10){const n=[],i=[],o=[],r=N_[s],a=F_[s],l=B_[s],c=O_[s],h=z.skin,d=z.dark,u=new Qt({color:z.white,emissive:4605510,flatShading:!0});n.push(u);const f=new Le({color:z.black});i.push(f);const p=new Me,_=new Me;p.add(_);const g=(it,ht,Pt,Z,tt,gt,rt,At,Nt)=>{const Bt=new bt(it,ht);return Bt.scale.set(Pt,Z,tt),Bt.position.set(gt,rt,At),Bt.castShadow=!0,Nt.add(Bt),Bt},m=(it,ht,Pt=!0)=>{const Z=new bt(ro(it),ao(n));return Z.castShadow=Pt,ht.add(Z),Z},x=new Me;x.position.set(-.17,.86,0),_.add(x),m([{geo:Nh,color:a,y:-.4},{geo:fe,color:kh,sx:.26,sy:.17,sz:.42,y:-.78,z:.07}],x);const y=new Me;y.position.set(.17,.86,0),_.add(y),m([{geo:Nh,color:a,y:-.4},{geo:fe,color:kh,sx:.26,sy:.17,sz:.42,y:-.78,z:.07}],y);const v=new Me;v.position.set(0,.86,0),_.add(v),m([{geo:fe,color:r,sx:.64,sy:.64,sz:.44,y:.3},{geo:fe,color:d,sx:.67,sy:.1,sz:.47,y:0},{geo:fe,color:c,sx:.15,sy:.13,sz:.34,x:-.4,y:.55},{geo:fe,color:c,sx:.15,sy:.13,sz:.34,x:.4,y:.55},{geo:fe,color:a,sx:.4,sy:.42,sz:.2,y:.34,z:-.31},{geo:fe,color:a,sx:.34,sy:.16,sz:.05,y:.36,z:.23}],v);const L=new Me;L.position.set(0,.62,0),v.add(L),m([{geo:Uh,color:h,sx:.29,sy:.29,sz:.29,y:.14},{geo:fe,color:Kx,sx:.1,sy:.035,sz:.04,y:.05,z:.275}],L,!1);const E=[],T=[];for(const it of[-1,1]){const ht=g(Uh,u,.105,.105,.105,it*.105,.16,.235,L);ht.castShadow=!1,E.push(ht);const Pt=g(ua,f,.05,.05,.05,it*.105,.16,.322,L);Pt.castShadow=!1,T.push(Pt)}const P=new Me;P.position.set(0,.29,0),L.add(P),m([{geo:Xx,color:l},{geo:Yx,color:l,y:-.07,sz:1.04},{geo:fe,color:on,sx:.46,sy:.1,sz:.1,y:.03,z:.31},{geo:fe,color:Hh,sx:.15,sy:.1,sz:.06,x:-.11,y:.03,z:.355},{geo:fe,color:Hh,sx:.15,sy:.1,sz:.06,x:.11,y:.03,z:.355}],P);const b=new Me;b.position.set(-.43,.54,0),v.add(b),m([{geo:Fh,color:r,y:-.3},{geo:ua,color:h,sx:.1,sy:.1,sz:.1,y:-.64}],b);const M=new Me;M.position.set(.43,.54,0),v.add(M),m([{geo:Fh,color:r,y:-.3},{geo:ua,color:h,sx:.1,sy:.1,sz:.1,y:-.64}],M);const D=new Me;D.position.set(0,-.64,.08),D.rotation.x=1.25,M.add(D);const G=ou(n,o),R=ru(n,o);G.group.position.set(0,-.04,.08),R.group.position.set(0,-.04,.12),D.add(G.group),D.add(R.group);const N=new Me,I=new Qt({color:s===0?3111935:16734794,flatShading:!0,side:De}),k=new Qt({color:16185337,flatShading:!0,side:De}),B=new bt(qx,I);B.scale.y=.66,B.position.y=5.3,B.castShadow=!0,N.add(B);const W=new bt(Zx,k);W.scale.y=.6,W.position.y=5.12,N.add(W);const K=new Le({color:3817287});for(const it of[-1,1]){const ht=new bt(mo,K);ht.scale.set(.022,4.1,.022),ht.position.set(it*1.05,3.25,0),ht.rotation.z=it*.52,N.add(ht);const Pt=new bt(mo,K);Pt.scale.set(.022,4.1,.022),Pt.position.set(0,3.25,it*1.05),Pt.rotation.x=-it*.52,N.add(Pt)}N.visible=!1,p.add(N);const et={team:s,kind:t,root:p,wobble:_,torso:v,head:L,helmet:P,armL:b,armR:M,legL:x,legR:y,weaponRoot:D,weaponRifle:G.group,weaponPistol:R.group,muzzle:G.muzzle,flash:G.flash,muzzles:{rifle:G.muzzle,pistol:R.muzzle},flashes:{rifle:G.flash,pistol:R.flash},eyes:E,pupils:T,mats:n,basicMats:i,flashMats:o,chute:N,seed:e};return fs(et,t),ec(et),et}function Qx(){const s=[],t=[],e=new Me,n=ou(s,t),i=ru(s,t);return e.add(n.group),e.add(i.group),{group:e,rifle:n.group,pistol:i.group,adsHidden:[n.scope,n.sightBlock],muzzles:{rifle:n.muzzle,pistol:i.muzzle},flashes:{rifle:n.flash,pistol:i.flash},mats:s,flashMats:t}}function fs(s,t){s.kind=t,s.weaponRifle.visible=t==="rifle",s.weaponPistol.visible=t==="pistol",s.muzzle=s.muzzles[t],s.flash=s.flashes[t];const e=t==="rifle"?"pistol":"rifle";s.flashes[e].visible=!1}function tc(s,t){const e=te(t,0,1),n=e<.999;for(const i of s.mats)i.transparent!==n&&(i.transparent=n,i.needsUpdate=!0),i.opacity=e;for(const i of s.basicMats)i.transparent!==n&&(i.transparent=n,i.needsUpdate=!0),i.opacity=e}function ec(s){s.root.quaternion.identity(),s.root.rotation.set(0,0,0),s.wobble.rotation.set(0,0,0),s.wobble.position.set(0,0,0),s.torso.rotation.set(0,0,0),s.head.rotation.set(0,0,0),s.helmet.rotation.set(0,0,0),s.helmet.position.set(0,.29,0),s.armL.rotation.set(-1.05,0,.45),s.armR.rotation.set(-1.25,0,-.2),s.legL.rotation.set(0,0,0),s.legR.rotation.set(0,0,0);for(const t of s.eyes)t.scale.setScalar(.105);for(const t of s.pupils)t.scale.setScalar(.05),t.position.z=.322;s.chute.visible=!1,s.flash.visible=!1,tc(s,1)}function t1(s,t){const e=Math.sin(t.phase),n=Math.cos(t.phase),i=te(t.moveAmt,0,1.35),o=s.seed;s.wobble.rotation.z=e*(.1+.22*i)+Math.sin(t.time*1.6+o)*.025,s.wobble.rotation.x=.05+.15*Math.min(1,i)-t.recoil*.22,s.wobble.position.y=Math.abs(n)*.085*i+(i<.08?Math.sin(t.time*2.1+o)*.015:0),s.legL.rotation.x=e*.92*i,s.legR.rotation.x=-e*.92*i,s.armL.rotation.x=-1.02+e*.22*i,s.armL.rotation.z=.46,s.armR.rotation.x=-1.25-t.recoil*.32+Math.sin(t.time*1.8+o)*.02,s.armR.rotation.z=-.2,s.weaponRoot.rotation.x=1.25+t.recoil*.12+t.aimPitch*.5,s.head.rotation.x=-t.recoil*.12+te(t.aimPitch*.35,-.4,.4),s.head.rotation.z=-e*.14*i+Math.sin(t.time*1.3+o)*.035,s.head.rotation.y=Math.sin(t.time*.9+o*2)*.08*(1-Math.min(1,i)),s.helmet.rotation.z=Math.sin(t.phase*1.05+.7+o)*(.1+.16*i)+Math.sin(t.time*3.1+o)*.025,s.helmet.rotation.x=-t.recoil*.22+Math.sin(t.phase*2+o)*.05*i,s.helmet.position.y=.29+Math.abs(Math.sin(t.phase*1+.4))*.024*i;const r=1+t.startle*.55;for(const a of s.eyes)a.scale.setScalar(.105*r);for(const a of s.pupils)a.scale.setScalar(.05*(1+t.startle*.4)),a.position.z=.322+t.startle*.035}const _l=new qe,Zh=new ln;function e1(s,t,e,n,i,o,r){t.root.visible=!0,t.chute.visible=!1,t.root.position.copy(e),t.root.quaternion.setFromEuler(_l.set(0,n,0)),t.wobble.rotation.set(0,0,0),t.wobble.position.set(0,0,0),t.root.updateMatrixWorld(!0),s.attach(t.helmet);const a=new A(i.x*.55+Ft(-2.2,2.2),Math.abs(i.y)*.35+Ft(4.6,6.6),i.z*.55+Ft(-2.2,2.2));a.x+=Math.sin(n)*1.6,a.z+=Math.cos(n)*1.6;const l=new A(Ft(-9,9),Ft(-7,7),Ft(-9,9));for(const c of t.eyes)c.scale.setScalar(.105*1.55);for(const c of t.pupils)c.scale.setScalar(.05*1.5),c.position.z=.355;return t.flash.visible=!1,tc(t,1),{rig:t,pos:e.clone(),vel:i.clone(),angVel:o.clone(),yaw:n,helmetDetached:!0,helmetVel:a,helmetAngVel:l,helmetBounces:0,helmetRest:!1,bounces:0,phase:"fly",timer:0,settleFrom:new ln,settleTo:new ln,flailTime:0,lieYaw:n+Ft(-.5,.5),ownerId:r}}function n1(s,t,e,n){s.timer+=t;const i=s.rig;if(s.phase==="fly"){s.vel.y-=22*t,s.pos.addScaledVector(s.vel,t),Zh.setFromEuler(_l.set(s.angVel.x*t,s.angVel.y*t,s.angVel.z*t)),i.root.quaternion.multiply(Zh),i.root.position.copy(s.pos);const r=e.support(s.pos.x,s.pos.z,s.pos.y)+.36;s.pos.y<=r&&s.vel.y<0&&(s.pos.y=r,s.bounces<2&&Math.abs(s.vel.y)>3.4?(s.vel.y=-s.vel.y*.42,s.vel.x*=.58,s.vel.z*=.58,s.angVel.multiplyScalar(.55),s.bounces++):(s.vel.set(0,0,0),s.angVel.set(0,0,0),s.phase="settle",s.timer=0,s.settleFrom.copy(i.root.quaternion),s.settleTo.setFromEuler(_l.set(-Math.PI/2+.08,s.lieYaw,0,"YXZ")))),s.flailTime+=t;const a=Math.sin(s.flailTime*24),l=Math.cos(s.flailTime*19);i.armL.rotation.x=-1+a*1.25,i.armL.rotation.z=.5+l*1.1,i.armR.rotation.x=-1.2-l*1.35,i.armR.rotation.z=-.3+a*1.15,i.legL.rotation.x=l*1.3,i.legR.rotation.x=-l*1.3,i.wobble.rotation.z=a*.28,i.wobble.rotation.x=0,i.head.rotation.z=l*.45,i.head.rotation.x=a*.25}else if(s.phase==="settle"){const o=Math.min(1,s.timer/.34),r=o*o*(3-2*o);i.root.quaternion.slerpQuaternions(s.settleFrom,s.settleTo,r);const a=e.support(s.pos.x,s.pos.z,s.pos.y)+.34;s.pos.y+=(a-s.pos.y)*Math.min(1,t*9),i.root.position.copy(s.pos);const l=Math.min(1,t*6);i.armL.rotation.x+=(-.4-i.armL.rotation.x)*l,i.armL.rotation.z+=(.9-i.armL.rotation.z)*l,i.armR.rotation.x+=(-.5-i.armR.rotation.x)*l,i.armR.rotation.z+=(-.85-i.armR.rotation.z)*l,i.legL.rotation.x+=(.15-i.legL.rotation.x)*l,i.legR.rotation.x+=(-.12-i.legR.rotation.x)*l,i.wobble.rotation.z+=(0-i.wobble.rotation.z)*l,i.head.rotation.z+=(0-i.head.rotation.z)*l,i.head.rotation.x+=(0-i.head.rotation.x)*l,s.timer>6.2&&(s.phase="fade",s.timer=0)}else if(s.phase==="fade"){const o=1-Math.min(1,s.timer/1.4);tc(i,o),s.timer>=1.4&&(s.phase="done")}if(s.helmetDetached&&!s.helmetRest){s.helmetVel.y-=21*t;const o=i.helmet;o.position.addScaledVector(s.helmetVel,t),o.rotation.x+=s.helmetAngVel.x*t,o.rotation.y+=s.helmetAngVel.y*t,o.rotation.z+=s.helmetAngVel.z*t;const r=e.support(o.position.x,o.position.z,o.position.y)+.16;o.position.y<=r&&s.helmetVel.y<0&&(o.position.y=r,Math.abs(s.helmetVel.y)>2.4&&s.helmetBounces<4?(s.helmetVel.y=-s.helmetVel.y*.48,s.helmetVel.x*=.6,s.helmetVel.z*=.6,s.helmetAngVel.multiplyScalar(.62),s.helmetBounces++,n(o.position,s.helmetBounces===1)):(s.helmetVel.set(0,0,0),s.helmetAngVel.set(0,0,0),s.helmetRest=!0,o.rotation.set(Ft(-.2,.2),o.rotation.y,Ft(-.25,.25)+(Math.random()<.5?0:Math.PI))))}return s.phase==="done"}function pa(s){const t=s.rig;s.helmetDetached&&(t.head.add(t.helmet),s.helmetDetached=!1),ec(t),t.root.visible=!1}function au(s,t,e,n,i,o,r,a,l,c){const h=l.ground(s.x,s.z),d=rr-h,u=d>.03,f=d>.55?.5:d>.03?.8:1,p=l.mudSlow(s.x,s.z);let _=e,g=n;const m=Math.hypot(_,g);m>1e-5&&(_/=m,g/=m);let x=0,y=1;c&&m>1e-5&&(x=(l.ground(s.x+_*.6,s.z+g*.6)-h)/.6,x>.42&&(y=te(1-(x-.42)*1.15,.42,1))),c&&m>1e-5&&x<-.55&&(y=Math.min(y,te(1+(x+.55)*.7,.6,1)));const v=i*f*y*p,L=c?54:13,E=_*v-t.x,T=g*v-t.z,P=Math.hypot(E,T);if(m>1e-5&&P>1e-5){const D=Math.min(P,L*r);t.x+=E/P*D,t.z+=T/P*D}else if(c){const D=Math.exp(-10*r);t.x*=D,t.z*=D}o&&c&&(t.y=Z_),t.y-=$_*r,s.x+=t.x*r,s.z+=t.z*r,l.resolveCircle(s,t,a),s.y+=t.y*r;const b=l.support(s.x,s.z,Math.max(s.y,h));let M=!1;return s.y<=b?(s.y=b,t.y<0&&(t.y=0),M=!0):c&&t.y<=0&&s.y-b<.55&&(s.y=b,t.y=0,M=!0),t.y>.5&&(M=!1),{grounded:M,inWater:u,depth:Math.max(0,d),slope:x}}const rn=new A,Cn=new A,hs=new A,ds=new A,$h=new A,Mr=new A,i1=1.55,s1=1.05,nc=1.15,ic=.78;function o1(){return{coverLow:!1,targetPoint:1,path:[],pathIdx:0,repathTimer:0,retargetTimer:0,mode:"advance",enemyId:-1,visible:!1,senseTimer:0,reaction:0,burstLeft:0,burstCooldown:.4,fireTimer:0,strafeDir:1,strafeTimer:1,wanderX:0,wanderZ:0,wandering:!1,wanderWait:0,stuckTimer:0,stuckX:0,stuckZ:0,avoidSign:1,wantJump:!1,defendOnly:!1,bubbleCooldown:0,alertT:0,entryNode:0,coverIdx:-1,coverSearchT:0,coverHold:0,peekT:0,peekSide:1,peekX:0,peekZ:0,coverLostT:0,coverApproachT:0,grenades:2,grenadeCooldown:0,nadeThrowT:0,nadeDodgeT:0,nadeDodgeX:0,nadeDodgeZ:0,hurtBy:-1,hurtByT:0,squadId:-1,role:"front",slot:0,routeVersion:0,avoidEdges:[],avoidT:0,regroupT:0,stallT:0,failReason:"",guardX:0,guardZ:0}}function r1(s,t,e){const n=t.coverClaims[e];if(n<0||n===s.id)return!0;const i=t.units[n];return!i||!i.alive||!i.ai||i.ai.mode!=="cover"||i.ai.coverIdx!==e}function ps(s,t){const e=s.ai;if(!e)return;const n=e.coverIdx;n>=0&&n<t.coverClaims.length&&t.coverClaims[n]===s.id&&(t.coverClaims[n]=-1)}function a1(s,t,e,n){const i=t.pos.y+(t.crouched?ic:nc);for(let o=.75;o<=2.15;o+=.45){const r=s.x-s.nz*n*o,a=s.z+s.nx*n*o;if(U.inBounds(r,a,1)&&!(Math.abs(e.ground(r,a)-s.y)>.85)&&!e.isBlocked(r,a,.4,s.y)&&(rn.set(r,s.y+1.55,a),Cn.set(t.pos.x,i,t.pos.z),!e.blockedLOS(rn,Cn)))return{x:r,z:a}}return null}function Kh(s,t,e=.2,n=2.6){const i=s.ai;i&&(i.alertT=Math.max(i.alertT,n),i.enemyId!==t&&(i.enemyId=t,i.reaction=Math.min(i.reaction,e),i.burstCooldown=Math.min(i.burstCooldown,.12)),i.senseTimer=Math.min(i.senseTimer,.05))}function l1(s,t,e,n){const i=e.world.coverPoints,o=e.world;let r=-1,a=1/0;const l=t.pos.x,c=t.pos.z,h=t.pos.y+(t.crouched?ic:nc);for(let d=0;d<i.length;d++){const u=i[d],f=u.x-s.pos.x,p=u.z-s.pos.z,_=Math.hypot(f,p);if(_>n||_<.8||!r1(s,e,d))continue;const g=l-u.x,m=c-u.z,x=Math.hypot(g,m)||1;if(x<4.5)continue;const y=(u.nx*g+u.nz*m)/x;if(y>-.3||(rn.set(u.x,u.y+(u.stance===1?1.5:.95),u.z),Cn.set(l,h,c),!o.blockedLOS(rn,Cn)))continue;const v=_-y*2.2+(u.stance===0?.6:0)+Math.random()*3.5;v<a&&(a=v,r=d)}return r}function go(s,t){const e=s.ai;e&&(s.bubbleText=t,s.bubbleT=1.5,e.bubbleCooldown=Ft(4.5,8.5))}function c1(s,t){for(let e=0;e<U.points.length;e++)if(t.pointOwner[e]!==s)return!1;return!0}U.vanguardRally;function lu(s,t=12){const e=s<t?0:1,n=e===0?s:s-t;return{team:e,squadIdx:Math.floor(n/4),slot:n%4}}function Dn(s,t){const e=[];for(const n of s.memberIds){const i=t.units[n];i&&i.alive&&e.push(i)}return e}function Bi(s,t){let e=0,n=0;const i=Dn(s,t);if(i.length===0)return{x:s.anchorX,z:s.anchorZ};for(const o of i)e+=o.pos.x,n+=o.pos.z;return{x:e/i.length,z:n/i.length}}function xl(s,t,e){let n=0;for(;n<s.length-1&&Math.hypot(s[n].x-t,s[n].z-e)<3.2;)n++;return n}function Qs(s){return new Set(s.avoidT>0?s.avoidEdges:[])}function sn(s,t){return U.entryLanes[s]?.[t]??[U.pointNode[s]]}function h1(s,t,e){const n=sn(s,t);return n[n.length-1]}function Cr(s,t,e,n){const i=e??s.lane,o=n??Bi(s,t),r=s.targetPoint,a=[];a.push([...sn(r,i)]);for(let l=0;l<3;l++)l!==i&&a.push([...sn(r,l)]);for(const l of a){const c=[];for(const h of l){const d=t.getPathToPoint(o.x,o.z,r,h);if(d.length===0)continue;let u=o.x,f=o.z,p=0;for(const _ of d)p+=Math.hypot(_.x-u,_.z-f),u=_.x,f=_.z;c.push({entry:h,route:d,len:p})}if(c.length>0){c.sort((p,_)=>p.len-_.len);const h=c[0],d=h.entry,u=h.route,f=s.entryNode!==d&&s.routeVersion>0;return s.entryNode=d,s.route=u,s.anchorX=o.x,s.anchorZ=o.z,s.laneAnchorX=o.x,s.laneAnchorZ=o.z,s.routeVersion++,f&&(t.stats.entrySwitches=(t.stats.entrySwitches??0)+1),cu(s,t),!0}}return t.stats.routeFails=(t.stats.routeFails??0)+1,s.lastBlockedT=t.time,!1}function cu(s,t){const e={x:s.anchorX,z:s.anchorZ};for(const n of s.memberIds){const i=t.units[n];if(!i||!i.alive||!i.ai)continue;const o=i.ai;if(o.squadId=s.id,o.targetPoint=s.targetPoint,o.entryNode=s.entryNode,o.routeVersion=s.routeVersion,Math.hypot(i.pos.x-e.x,i.pos.z-e.z)<9||s.task==="guard")o.path=s.task==="guard"?[{x:s.guardX+(o.slot%2===0?-2:2)*0,z:s.guardZ},{x:s.guardX,z:s.guardZ}]:s.route.map(a=>({x:a.x,z:a.z})),o.pathIdx=0;else{const a=t.getPathToPoint(i.pos.x,i.pos.z,s.targetPoint,s.entryNode,Qs(o));a.length>0?(o.path=a,o.pathIdx=0):(o.path=s.route.map(l=>({x:l.x,z:l.z})),o.pathIdx=0)}o.repathTimer=3.5,o.mode="advance",o.coverIdx=-1,o.coverSearchT=Ft(.2,.7)}}function jo(s,t,e){const n=Bi(s,t);let i=-1,o=1/0;for(let r=0;r<U.points.length;r++){if(r===e||t.pointOwner[r]===s.team||!t.getPathToPoint(n.x,n.z,r,sn(r,s.lane)[0]).length)continue;let a=0;for(const u of t.squads??[])u!==s&&u.team===s.team&&u.targetPoint===r&&u.task!=="guard"&&a++;const l=U.points[r],c=Math.hypot(l.x-n.x,l.z-n.z),h=U.id==="valley"?s.lane===0&&r===1?-14:s.lane===0&&r===2?8:0:0,d=c+a*28+h;d<o&&(o=d,i=r)}if(i<0){s.lastBlockedT=t.time;return}s.targetPoint=i,s.task="advance",s.targetSince=t.time,s.guardUntil=0,Cr(s,t)}function lr(s,t,e,n,i){if(s.task=e,s.targetPoint=n,s.targetSince=t.time,s.flankCooldown=e==="flank"?Math.max(s.flankCooldown,18):s.flankCooldown,e==="guard"){const r=U.points[n],a=U.teamHome[1-s.team];let l=a.x-r.x,c=a.z-r.z;const h=Math.hypot(l,c)||1;l/=h,c/=h;let d=r.x+l*(We+1.2),u=r.z+c*(We+1.2);if(!U.inBounds(d,u,2)||t.world.isBlocked(d,u,.5,t.world.ground(d,u))){const p=U.navNodes[h1(n,s.lane)];d=p.x,u=p.z}return s.guardX=d,s.guardZ=u,s.guardUntil=t.time+15,s.route=[{x:d,z:u}],s.anchorX=Bi(s,t).x,s.anchorZ=Bi(s,t).z,s.routeVersion++,cu(s,t),Dn(s,t).forEach((p,_)=>{p.ai&&(p.ai.role=_<2?"guard":"rear",p.ai.guardX=d,p.ai.guardZ=u,_<2?(p.ai.path=[{x:d,z:u}],p.ai.pathIdx=0):(p.ai.path=[{x:r.x-l*4.5+(_%2?2.2:-2.2),z:r.z-c*4.5}],p.ai.pathIdx=0))}),t.stats.guardAssigns=(t.stats.guardAssigns??0)+1,t.reinforceLog?.push({t:Math.round(t.time*10)/10,team:s.team,pointIdx:n,squadId:s.id,count:2,kind:"guard"}),t.onSquadEvent?.({type:"guard",team:s.team,pointIdx:n,count:2,squadId:s.id,t:t.time}),!0}return Dn(s,t).forEach((r,a)=>{r.ai&&(r.ai.role=a<2?"front":"rear")}),Cr(s,t,i)}function d1(s){s.squads=[],cr.clear(),hr.clear(),vl.clear(),yl.clear(),s.stuckLog=[],s.reinforceLog=[],s.flankLog=[];const t=s.teamSize??12,e=Math.max(1,Math.floor((t-1+3)/4)),n=U.points.length-1;for(const i of[0,1])for(let o=0;o<e;o++){const r=[];for(const p of s.units){if(p.isPlayer||!p.ai||p.team!==i)continue;lu(p.id,t).squadIdx===o&&r.push(p.id)}if(r.sort((p,_)=>p-_),r.length===0)continue;const a=U.teamHome[i],l=U.squadPlan(i,o,e),h=o===0?U.vanguardRally[i]:a;let d=2;if(l.targetHint==="north")d=1;else if(l.targetHint==="south")d=Math.min(3,n-1);else if(l.targetHint==="rear"){const p=U.initialControl.findIndex(_=>i===lt?_>.5:_<-.5);d=p>=0?p:i===lt?0:n}const u=l.targetHint==="rear",f={id:s.squads.length,team:i,lane:l.lane,name:(i===lt?"蓝":"红")+l.name,memberIds:r,targetPoint:d,task:"advance",entryNode:-1,route:[],routeVersion:0,anchorX:h.x,anchorZ:h.z,laneAnchorX:h.x,laneAnchorZ:h.z,targetSince:0,guardUntil:0,guardX:0,guardZ:0,sightX:0,sightZ:0,sightT:-99,sightEnemyId:-1,startDelay:l.startDelay,flankCooldown:l.targetHint==="support"?16:0,lastBlockedT:-99};s.squads.push(f),r.forEach((p,_)=>{const g=s.units[p];!g||!g.ai||(g.ai.squadId=f.id,g.ai.slot=_,g.ai.role=_<2?"front":"rear",g.ai.targetPoint=f.targetPoint)}),Cr(f,s,void 0,h),u&&U.id==="ridge"&&(lr(f,s,"guard",d),f.guardUntil=20)}}const cr=new Map,hr=new Map,vl=new Map,yl=new Set;function u1(s,t){const e=s.squads;if(!e)return;for(const i of e){i.flankCooldown=Math.max(0,i.flankCooldown-t);const o=`${i.team}:${i.targetPoint}`;s.contested[i.targetPoint]?(cr.has(o)||cr.set(o,s.time),i.targetPoint===2&&(hr.set(i.team,(hr.get(i.team)??0)+t/Math.max(1,e.filter(r=>r.team===i.team&&r.targetPoint===2).length)),vl.set(i.team,s.time))):cr.delete(o)}const n=(i,o)=>{if(s.pointOwner[o]!==i)return!1;const r=i===lt?s.control[o]<.985:s.control[o]>-.985;return s.contested[o]||r};for(const i of e){const o=i.team;if(Dn(i,s).length===0)continue;for(let c=0;c<U.points.length;c++){if(s.pointOwner[c]!==o||!n(o,c)||c===i.targetPoint&&(i.task==="reinforce"||i.task==="guard"||i.task==="capture"))continue;let h=!1;for(const f of e)f===i||f.team!==o||f.targetPoint===c&&(f.task==="reinforce"||f.task==="flank")&&Dn(f,s).length>0&&(h=!0);if(h)continue;let d=null,u=1/0;for(const f of e){if(f.team!==o||Dn(f,s).length===0||f.task==="guard"&&f.targetPoint===c)continue;const _=Bi(f,s),g=Math.hypot(_.x-U.points[c].x,_.z-U.points[c].z),m=f.task==="capture"&&f.targetPoint!==c?25:0;g+m<u&&(u=g+m,d=f)}if(d===i&&lr(i,s,"reinforce",c)){s.stats.reinforceEvents=(s.stats.reinforceEvents??0)+1;const f=Dn(i,s).length;s.reinforceLog?.push({t:Math.round(s.time*10)/10,team:o,pointIdx:c,squadId:i.id,count:f,kind:"reinforce"}),s.onSquadEvent?.({type:"reinforce",team:o,pointIdx:c,count:f,squadId:i.id,t:s.time});continue}}const a=i.targetPoint,l=s.pointOwner[a]===o;if(l&&!n(o,a)&&(i.task==="advance"||i.task==="capture"||i.task==="flank"||i.task==="reinforce")){e.some(h=>h!==i&&h.team===o&&h.targetPoint===a&&h.task==="guard"&&Dn(h,s).length>0)?jo(i,s,a):lr(i,s,"guard",a);continue}if(i.task==="guard"){s.time>=i.guardUntil&&jo(i,s,a);continue}if(i.task==="reinforce"&&l&&!n(o,a)){jo(i,s,a);continue}if(i.route.length===0&&(Cr(i,s)||jo(i,s,a)),i.task==="advance"||i.task==="capture"){const h=i.lane===0&&i.targetPoint===2&&s.pointOwner[2]!==o&&s.time-i.targetSince>4.5&&i.memberIds.length>=3&&Dn(i,s).length<=i.memberIds.length-1&&i.targetPoint===2||e.some(u=>u.team===o&&u.lane===1&&s.time-u.lastBlockedT<12)||(hr.get(o)??0)>2.2&&s.time-(vl.get(o)??-99)<4||i.targetPoint===2&&s.pointOwner[2]!==o&&s.pointOwner[2]!==null&&s.time-i.targetSince>4,d=e.find(u=>u.team===o&&u.task==="flank"&&Dn(u,s).length>0);h&&!d&&i.lane!==2&&i.flankCooldown<=0&&(i.lane===0||i.targetPoint===2)&&lr(i,s,"flank",2,2)&&(s.stats.flankDispatches=(s.stats.flankDispatches??0)+1,s.flankLog?.push({t:Math.round(s.time*10)/10,team:o,squadId:i.id,x:Math.round(Bi(i,s).x),z:Math.round(Bi(i,s).z),kind:"dispatch"}))}}}function Ml(s,t,e){const n=s.ai,i=t.squads?.find(h=>h.id===n.squadId);if(i){n.targetPoint=i.targetPoint,n.entryNode=i.entryNode,n.path=i.route.map(h=>({x:h.x,z:h.z})),n.pathIdx=0,n.repathTimer=4;return}const o=s.team,r=c1(o,t);let a=-1,l=1/0;for(let h=0;h<U.points.length;h++){const d=U.points[h],u=t.pointOwner[h]===o;if(r){if(!u)continue}else if(u)continue;let f=0;for(const g of t.units)g!==s&&g.alive&&g.ai&&g.ai.targetPoint===h&&g.team===o&&f++;const _=Math.hypot(d.x-s.pos.x,d.z-s.pos.z)+f*17+(e?Math.random()*10:Math.random()*22);_<l&&(l=_,a=h)}a<0&&(a=Math.floor(Math.random()*U.points.length)),n.defendOnly=r,n.targetPoint=a,n.mode="advance",n.wandering=!1,n.wanderWait=0,n.coverIdx=-1,n.peekT=0;const c=sn(a,1);n.entryNode=c[Math.floor(Math.random()*c.length)],n.path=t.getPathToPoint(s.pos.x,s.pos.z,a,n.entryNode),n.pathIdx=n.path.length>1&&Math.hypot(n.path[0].x-s.pos.x,n.path[0].z-s.pos.z)<3.2?1:0,n.repathTimer=Ft(4.5,7),n.retargetTimer=Ft(4,7)}function Jh(s,t){const e=s.ai;e.enemyId=-1,e.visible=!1,e.mode="advance",e.senseTimer=Math.random()*.3,e.reaction=0,e.burstLeft=0,e.burstCooldown=Ft(.1,.5),e.fireTimer=0,e.strafeDir=Math.random()<.5?-1:1,e.strafeTimer=Ft(.8,2),e.wandering=!1,e.wanderWait=0,e.wanderX=s.pos.x,e.wanderZ=s.pos.z,e.stuckTimer=0,e.stuckX=s.pos.x,e.stuckZ=s.pos.z,e.wantJump=!1,e.avoidSign=Math.random()<.5?-1:1,e.bubbleCooldown=Ft(1.5,6),e.alertT=0,e.coverIdx=-1,e.coverSearchT=Ft(.3,1),e.coverHold=0,e.peekT=0,e.peekSide=Math.random()<.5?-1:1,e.peekX=0,e.peekZ=0,e.coverLostT=0,e.coverLow=!1,e.coverApproachT=0,e.grenades=2,e.grenadeCooldown=Ft(9,18),e.nadeThrowT=0,e.nadeDodgeT=0,e.hurtBy=-1,e.hurtByT=0,s.crouched=!1;const n=t.squads?.find(i=>i.id===e.squadId);if(n){e.slot=Math.max(0,n.memberIds.indexOf(s.id)),e.role=n.task==="guard"?e.slot<2?"guard":"rear":e.slot<2?"front":"rear",e.targetPoint=n.targetPoint,e.entryNode=n.entryNode,e.routeVersion=n.routeVersion;const i=t.getPathToPoint(s.pos.x,s.pos.z,n.targetPoint,n.entryNode);e.path=i.length?i:n.route.map(o=>({x:o.x,z:o.z})),e.pathIdx=xl(e.path,s.pos.x,s.pos.z),e.repathTimer=2,e.avoidEdges=[],e.avoidT=0,e.stallT=0}else Ml(s,t,!0)}function f1(s,t,e){rn.set(s.pos.x,s.pos.y+(s.crouched?s1:i1),s.pos.z);let n=-1,i=Bd;for(const o of t.units){if(!o.alive||o.team===s.team)continue;const r=o.pos.x-s.pos.x,a=o.pos.z-s.pos.z,l=Math.hypot(r,a);l>i||Math.abs(o.pos.y-s.pos.y)>Od||(Cn.set(o.pos.x,o.pos.y+(o.crouched?ic:nc),o.pos.z),!t.world.blockedLOS(rn,Cn)&&(n=o.id,i=l))}if(n>=0){const o=t.squads?.find(a=>a.id===e.squadId),r=t.units[n];o&&r&&(o.sightX=r.pos.x,o.sightZ=r.pos.z,o.sightT=t.time,o.sightEnemyId=n)}n!==e.enemyId&&(n>=0&&(e.reaction=Ft(.28,.58),e.burstLeft=0,e.burstCooldown=Ft(.05,.35),Math.random()<.32&&go(s,"!")),e.enemyId=n),e.visible=n>=0}function p1(s,t,e,n,i){const o=n.world,r=Math.atan2(s,t),a=[0,i*.55,i*1.15,i*1.85,i*2.6,-i*.7,Math.PI];for(const l of a){const c=r+l,h=Math.sin(c),d=Math.cos(c),u=e.pos.x+h*1.15,f=e.pos.z+d*1.15;if(U.inBounds(u,f,1.2)&&!o.isBlocked(u,f,.48,e.pos.y)&&!(o.ground(u,f)>e.pos.y+1.25))return{x:h,z:d}}return{x:s,z:t}}function m1(s,t,e,n){rn.set(s.pos.x,s.pos.y+(s.crouched?1.12:1.58),s.pos.z),Cn.set(t.pos.x,t.pos.y+(t.crouched?.8:1.18),t.pos.z),hs.subVectors(Cn,rn);const i=hs.length();if(i<.2)return;hs.multiplyScalar(1/i);const o=Math.max(.02,.038+(n?.012:0)+(i>26?.01:0)+(i>40?.016:0)-(s.crouched?.008:0));ds.set(0,1,0).cross(hs),ds.lengthSq()<1e-6&&ds.set(1,0,0),ds.normalize(),$h.copy(hs).cross(ds).normalize();const r=Math.random()*Math.PI*2,a=(Math.random()+Math.random())*.5*o;Mr.copy(hs).addScaledVector(ds,Math.cos(r)*a).addScaledVector($h,Math.sin(r)*a).normalize(),e.aiShoot(s,rn,Mr),s.recoil=1,s.flashTimer=.055,s.lastShotTime=e.time}function g1(s,t,e,n){if(!t.throwGrenade||e.grenades<=0||e.grenadeCooldown>0||e.nadeThrowT>0)return;let i=null;const o=n&&n.alive&&e.visible?n:null,r=e.hurtBy>=0&&e.hurtByT>0?t.units[e.hurtBy]:null,a=d=>Math.hypot(d.pos.x-s.pos.x,d.pos.z-s.pos.z);if(o){const d=a(o),u=o.spotT>0,f=r===o;d>=9&&d<=27&&(o.crouched||u||f||s.health<42)&&Math.random()<.5&&(i={x:o.pos.x,z:o.pos.z})}if(!i&&r&&r.alive&&r.team!==s.team){const d=a(r);d>=9&&d<=28&&(i={x:r.pos.x,z:r.pos.z})}if(!i)for(const d of t.units){if(!d.alive||d.team===s.team||d.spotT<=0)continue;const u=a(d);if(u>=10&&u<=28){i={x:d.pos.x,z:d.pos.z};break}}if(!i&&e.mode==="capture"){const d=U.points[e.targetPoint];for(const u of t.units){if(!u.alive||u.team===s.team)continue;const f=a(u),p=Math.hypot(u.pos.x-d.x,u.pos.z-d.z);if(f>=8&&f<=24&&p<We+1){i={x:u.pos.x,z:u.pos.z};break}}}if(!i)for(const d of t.units){if(!d.alive||d.team===s.team)continue;const u=a(d);if(u<8||u>26)continue;let f=0,p=0,_=0;for(const g of t.units)!g.alive||g.team===s.team||Math.hypot(g.pos.x-d.pos.x,g.pos.z-d.pos.z)<5&&(f++,p+=g.pos.x,_+=g.pos.z);if(f>=2){i={x:p/f,z:_/f};break}}if(!i)return;const l=i.x+Ft(-2,2),c=i.z+Ft(-2,2);if(Math.hypot(l-s.pos.x,c-s.pos.z)<7.5)return;for(const d of t.units)if(!(!d.alive||d.team!==s.team)&&Math.hypot(d.pos.x-l,d.pos.z-c)<6.5)return;rn.set(s.pos.x,s.pos.y+1.6,s.pos.z),Cn.set(l,t.world.ground(l,c)+.45,c);const h=rn.distanceTo(Cn);if(h>1){Mr.subVectors(Cn,rn).multiplyScalar(1/h);const d=t.world.raycast(rn,Mr,h);if(d&&d.cover==="high"&&d.t<h-1.2)return}t.throwGrenade(s,l,c)&&Math.random()<.7&&go(s,Math.random()<.5?"手雷!":Math.random()<.5?"吃我一雷!":"敬礼!")}function _1(s,t,e){if(!t.activeGrenades||e.nadeDodgeT>0)return;const n=t.activeGrenades();for(const i of n){if(i.team===s.team||i.fuse<=.4)continue;const o=s.pos.x-i.x,r=s.pos.z-i.z,a=Math.hypot(o,r);if(a>4.6)continue;const l=a>.05?Math.atan2(o,r):Math.random()*Math.PI*2;let c=Math.sin(l),h=Math.cos(l),d=-1/0;for(const u of[0,.55,-.55,1.1,-1.1,1.7,-1.7,Math.PI]){const f=l+u,p=Math.sin(f),_=Math.cos(f),g=s.pos.x+p*5,m=s.pos.z+_*5;if(!U.inBounds(g,m,1.5)||t.world.isBlocked(g,m,.45,s.pos.y))continue;const x=Math.hypot(g-i.x,m-i.z);x>d&&(d=x,c=p,h=_)}e.nadeDodgeX=c,e.nadeDodgeZ=h,e.nadeDodgeT=1.5,ps(s,t),e.mode="advance",e.coverIdx=-1,e.peekT=0,e.coverLow=!1,e.coverApproachT=0,e.coverSearchT=1.6,s.crouched=!1,Math.random()<.6&&go(s,Math.random()<.5?"手雷!":"快跑!");break}}function x1(s,t,e){const n=s.ai;if(!n||!s.alive)return;const i=t.world,o=s.team;n.retargetTimer-=e,n.senseTimer-=e,n.reaction-=e,n.repathTimer-=e,n.strafeTimer-=e,n.alertT-=e,n.coverSearchT-=e,n.grenadeCooldown-=e,n.nadeThrowT-=e,n.avoidT>0&&(n.avoidT-=e),n.hurtByT>0&&(n.hurtByT-=e,n.hurtByT<=0&&(n.hurtBy=-1));const r=t.squads?.find(I=>I.id===n.squadId)??null;n.senseTimer<=0&&(n.senseTimer=.22+Math.random()*.16,f1(s,t,n));const a=n.enemyId>=0?t.units[n.enemyId]:null;if((!a||!a.alive)&&(n.enemyId=-1,n.visible=!1),_1(s,t,n),g1(s,t,n,a),r){if(n.targetPoint=r.targetPoint,n.entryNode=r.entryNode,n.routeVersion!==r.routeVersion&&(n.routeVersion=r.routeVersion,n.path.length===0)){const I=t.getPathToPoint(s.pos.x,s.pos.z,n.targetPoint,n.entryNode,Qs(n));I.length&&(n.path=I,n.pathIdx=0)}}else{const I=t.pointOwner[n.targetPoint];n.retargetTimer<=0?(n.retargetTimer=Ft(3.5,6.5),n.mode!=="cover"&&Ml(s,t,!1)):I===o&&!n.defendOnly&&(n.mode==="capture"||n.mode==="advance")&&Ml(s,t,!1)}s.crouched=!1;const l=!!(a&&a.alive&&n.visible);if(n.mode==="cover"){const I=n.coverIdx>=0?i.coverPoints[n.coverIdx]:null;if(!I||!a||!a.alive)ps(s,t),n.mode="advance",n.coverIdx=-1,n.peekT=0,n.coverLow=!1,n.coverApproachT=0;else{const k=Math.hypot(a.pos.x-I.x,a.pos.z-I.z)||1,B=(I.nx*(a.pos.x-I.x)+I.nz*(a.pos.z-I.z))/k;(k<6||B>-.15)&&(ps(s,t),n.mode="advance",n.coverIdx=-1,n.peekT=0,n.coverLow=!1,n.coverApproachT=0)}}if(n.mode!=="cover"&&l&&n.coverSearchT<=0){const I=s.health<38,k=n.mode==="capture"?6.5:I?18:11,B=l1(s,a,t,k);B>=0?(n.mode="cover",n.coverIdx=B,t.coverClaims[B]=s.id,n.coverApproachT=0,n.peekT=0,n.peekSide=Math.random()<.5?-1:1,n.coverHold=Ft(.3,.8),n.coverLostT=0,n.wandering=!1,n.coverLow=i.coverPoints[B].stance===0,n.coverLow&&(t.stats.crouchHides=(t.stats.crouchHides??0)+1),t.stats.coverEntries++,n.coverSearchT=Ft(1.8,2.8)):n.coverSearchT=Ft(.6,1.1)}const c=U.points[n.targetPoint],h=c.x-s.pos.x,d=c.z-s.pos.z,u=Math.hypot(h,d),f=Math.abs(s.pos.y-c.y)<2.4;let p=0,_=0,g=!1,m=En;if(n.mode==="advance"){const I=!!(r&&t.time<r.startDelay&&Math.hypot(s.pos.x-r.anchorX,s.pos.z-r.anchorZ)<12),k=n.role==="guard"&&r?.task==="guard",B=n.role==="rear"&&!!r&&r.task!=="guard"&&u<We+4.2;if(I)g=!1,a&&a.alive&&n.visible;else if(k){const W=n.path[Math.min(n.pathIdx,n.path.length-1)]??{x:n.guardX,z:n.guardZ};Math.hypot(W.x-s.pos.x,W.z-s.pos.z)>1.1?(p=W.x,_=W.z,g=!0,m=qs):g=!1}else if(u<We-2.4&&f&&!B)n.mode="capture",n.wandering=!1,n.wanderWait=Ft(.1,.9);else{let W=n.path.length===0;if(n.repathTimer<=0&&(n.repathTimer=4),W&&!(r&&n.role==="rear"&&u<We+6)){const et=Qs(n);let it=t.getPathToPoint(s.pos.x,s.pos.z,n.targetPoint,n.entryNode,et);if(!it.length){const ht=r?.lane??1,Pt=[...new Set([...sn(n.targetPoint,ht),...sn(n.targetPoint,0),...sn(n.targetPoint,1),...sn(n.targetPoint,2)])];for(const Z of Pt){if(Z===n.entryNode)continue;const tt=t.getPathToPoint(s.pos.x,s.pos.z,n.targetPoint,Z,et);if(tt.length){it=tt,n.entryNode=Z,t.stats.entrySwitches=(t.stats.entrySwitches??0)+1,n.failReason=`entry_switch@${Math.round(s.pos.x)},${Math.round(s.pos.z)}`;break}}it.length||(n.failReason=`no_route@${Math.round(s.pos.x)},${Math.round(s.pos.z)}`,t.stats.routeFails=(t.stats.routeFails??0)+1,r&&(r.lastBlockedT=t.time))}it.length&&(n.path=it,n.pathIdx=xl(it,s.pos.x,s.pos.z))}for(;n.pathIdx<n.path.length-1&&Math.hypot(n.path[n.pathIdx].x-s.pos.x,n.path[n.pathIdx].z-s.pos.z)<2.4;)n.pathIdx++;const K=n.path[Math.min(n.pathIdx,n.path.length-1)];if(K){const et=n.path[Math.max(0,n.pathIdx-1)];let it=0,ht=0;const Pt=n.role==="rear"?1.7:1.15;if(n.path.length>1&&et!==K){const tt=K.x-et.x,gt=K.z-et.z,rt=Math.hypot(tt,gt)||1,At=n.slot%2===0?-1:1;it=-gt/rt*At*Pt,ht=tt/rt*At*Pt}p=K.x+it,_=K.z+ht,(i.isBlocked(p,_,.35,i.ground(p,_))||!U.inBounds(p,_,.8))&&(p=K.x,_=K.z);const Z=Math.hypot(p-s.pos.x,_-s.pos.z);g=B?Z>1.2&&u>We+5.6:Z>1.1,B&&(g=!1),m=r?.task==="reinforce"||r?.task==="flank"||u>13?qs:En}}}if(n.mode==="capture"){if(!f||u>We+1.6)n.mode="advance",n.repathTimer=0;else if(n.wandering)p=n.wanderX,_=n.wanderZ,Math.hypot(p-s.pos.x,_-s.pos.z)<.9?(n.wandering=!1,n.wanderWait=Ft(.4,1.7)):(g=!0,m=En*.85);else if(n.wanderWait-=e,n.wanderWait<=0){for(let I=0;I<7;I++){const k=Math.random()*Math.PI*2,B=Math.sqrt(Math.random())*6,W=c.x+Math.cos(k)*B,K=c.z+Math.sin(k)*B;if(Math.abs(i.ground(W,K)-c.y)<.9&&!i.isBlocked(W,K,.6,c.y)){n.wanderX=W,n.wanderZ=K,n.wandering=!0;break}}n.wandering||(n.wanderWait=.5)}}let x=0,y=0,v=!1;if(n.mode==="cover"&&a&&a.alive){const I=i.coverPoints[n.coverIdx],k=I.stance===0,B=I.x-s.pos.x,W=I.z-s.pos.z,K=Math.hypot(B,W);if(n.peekT>0){if(n.peekT-=e,v=!0,k)s.crouched=!1,g=!1;else{const et=n.peekX-s.pos.x,it=n.peekZ-s.pos.z,ht=Math.hypot(et,it);ht>.22?(x=et/ht,y=it/ht,g=!0,m=En*1.02):g=!1}n.peekT<=0&&(n.coverHold=s.health<55?Ft(1.2,2.3):Ft(.55,1.25))}else if(K>.55)s.crouched=!1,n.coverApproachT+=e,n.coverApproachT>2.2?(ps(s,t),n.mode="advance",n.coverIdx=-1,n.peekT=0,n.coverLow=!1,n.coverApproachT=0,n.coverSearchT=Ft(.6,1.2),t.stats.coverFails=(t.stats.coverFails??0)+1):(x=B/K,y=W/K,g=!0,m=K>2.5?qs:En);else if(g=!1,n.coverApproachT=0,s.crouched=k,n.coverHold-=e,n.coverHold<=0)if(k)s.crouched=!1,n.peekX=I.x,n.peekZ=I.z,n.peekT=Ft(.85,1.45),n.coverLostT=0,t.stats.peeks++;else{let et=null;for(const it of[n.peekSide,-n.peekSide])if(et=a1(I,a,i,it),et){n.peekSide=it;break}et?(n.peekX=et.x,n.peekZ=et.z,n.peekT=Ft(.85,1.45),n.coverLostT=0,t.stats.peeks++):(ps(s,t),n.mode="advance",n.coverIdx=-1,n.coverLow=!1,n.coverApproachT=0,n.coverSearchT=Ft(1.4,2.2),t.stats.coverFails=(t.stats.coverFails??0)+1)}n.mode==="cover"&&!l&&!v&&n.peekT<=0?(n.coverLostT+=e,n.coverLostT>2.2&&n.alertT<=0&&(ps(s,t),n.mode="advance",n.coverIdx=-1,n.coverLow=!1,n.coverApproachT=0)):l&&(n.coverLostT=0)}if(n.mode!=="cover"&&(s.crouched=!1),g&&n.mode!=="cover"){const I=p-s.pos.x,k=_-s.pos.z,B=Math.hypot(I,k)||1;x=I/B,y=k/B}let L=!1;if(n.mode!=="cover"&&a&&a.alive&&n.visible){const I=a.pos.x-s.pos.x,k=a.pos.z-s.pos.z,B=Math.hypot(I,k)||1,W=I/B,K=k/B;if(B<33){L=!0,n.strafeTimer<=0&&(n.strafeTimer=Ft(.8,1.8),n.strafeDir=Math.random()<.5?-1:1);const et=-K*n.strafeDir,it=W*n.strafeDir,ht=B>24?.55:B>13?.1:B<7?-.42:0,Pt=B>24?.6:.85;if(n.mode==="capture"||B<11)x=et*Pt+W*ht,y=it*Pt+K*ht,g=!0,m=En*(B>24?.95:.82);else if(g){x=x*.84+et*.26,y=y*.84+it*.26;const tt=Math.hypot(x,y)||1;x/=tt,y/=tt,m=Math.max(En*.9,m*.86)}else x=et*Pt+W*ht,y=it*Pt+K*ht,g=!0,m=En*.82;if(n.mode==="capture"){const tt=c.x-s.pos.x,gt=c.z-s.pos.z,rt=Math.hypot(tt,gt)||1;rt>5.6&&(x=x*.25+tt/rt*.85,y=y*.25+gt/rt*.85)}}else m=qs}if(a&&a.alive&&!n.visible&&n.alertT>0&&n.mode==="advance"){const I=a.pos.x-s.pos.x,k=a.pos.z-s.pos.z,B=Math.hypot(I,k)||1;g?(x=x*.45+I/B*.75,y=y*.45+k/B*.75,m=Math.min(m,En*.92)):(x=I/B,y=k/B,g=!0,m=En*.9)}n.nadeDodgeT>0&&(n.nadeDodgeT-=e,s.crouched=!1,x=n.nadeDodgeX,y=n.nadeDodgeZ,g=!0,m=qs);let E=0,T=0;if(!s.crouched)for(const I of t.units){if(I===s||!I.alive||I.team!==o)continue;const k=s.pos.x-I.pos.x,B=s.pos.z-I.pos.z,W=k*k+B*B;if(W>Ks*Ks||W<1e-6)continue;const K=Math.sqrt(W),et=(Ks-K)/Ks;E+=k/K*et,T+=B/K*et}const P=Math.hypot(E,T);if(P>.02){const I=E/P,k=T/P,B=Math.min(1,P)*.95;g?(x=x*.6+I*B,y=y*.6+k*B):P>.3&&(x=I,y=k,g=!0,m=En*.7)}if(n.bubbleCooldown-=e,s.bubbleT<=0){if(s.startle>.85&&n.bubbleCooldown<=0&&Math.random()<.5)go(s,Math.random()<.6?"我帽子!":"哎哟!");else if(n.bubbleCooldown<=0&&(!n.visible||n.mode==="advance")&&g&&Math.random()<e*.075){const I=Math.random();go(s,I<.4?"冲啊!":I<.7?"跟上!":"!")}}if(n.stuckTimer+=e,n.stuckTimer>=1.5){const I=Math.hypot(s.pos.x-n.stuckX,s.pos.z-n.stuckZ),k=g&&I<.5&&!(a&&a.alive&&n.visible);if(g&&I<.5){n.wantJump=!0,n.avoidSign=Math.random()<.5?-1:1,n.repathTimer=0;const B=Math.atan2(x,y)+n.avoidSign*Ft(.9,1.9);if(x=Math.sin(B),y=Math.cos(B),k){n.stallT+=1.5;const W=U.nearestNav(s.pos.x,s.pos.z),K=n.path[Math.min(n.pathIdx,Math.max(0,n.path.length-1))],et=U.nearestNav(K?.x??p,K?.z??_);n.failReason=n.failReason||`stuck@${Math.round(s.pos.x)},${Math.round(s.pos.z)}`,W!==et&&(n.avoidEdges.push(U.edgeKey(W,et)),n.avoidEdges.length>4&&n.avoidEdges.shift(),n.avoidT=9);let it=t.getPathToPoint(s.pos.x,s.pos.z,n.targetPoint,n.entryNode,Qs(n));if(!it.length&&r){const ht=r.lane,Pt=[...new Set([...sn(n.targetPoint,ht),...sn(n.targetPoint,0),...sn(n.targetPoint,1),...sn(n.targetPoint,2)])];for(const Z of Pt){if(Z===n.entryNode)continue;const tt=t.getPathToPoint(s.pos.x,s.pos.z,n.targetPoint,Z,Qs(n));if(tt.length){it=tt,n.entryNode=Z,t.stats.entrySwitches=(t.stats.entrySwitches??0)+1;break}}}if(it.length){n.path=it,n.pathIdx=xl(it,s.pos.x,s.pos.z);const ht=n.path[n.pathIdx];if(ht){const Pt=ht.x-s.pos.x,Z=ht.z-s.pos.z,tt=Math.hypot(Pt,Z)||1,gt=Pt/tt,rt=Z/tt,At=n.avoidSign||(n.slot%2===0?-1:1);for(const[Nt,Bt]of[[At,0],[-At,0],[At,1.2],[-At,1.2]]){const pe=-rt*Nt,Zt=gt*Nt,he=s.pos.x+pe*3.4-gt*Bt,O=s.pos.z+Zt*3.4-rt*Bt;if(U.inBounds(he,O,.8)&&!i.isBlocked(he,O,.42,i.ground(he,O))){n.path.splice(n.pathIdx,0,{x:he,z:O});break}}}n.repathTimer=5}else t.stats.routeFails=(t.stats.routeFails??0)+1,r&&(r.lastBlockedT=t.time);n.stallT>=3&&(t.stats.stuckEvents=(t.stats.stuckEvents??0)+1,t.stuckLog?.push({t:Math.round(t.time*10)/10,x:Math.round(s.pos.x),z:Math.round(s.pos.z),reason:n.failReason,team:s.team,id:s.id,dur:Math.round(n.stallT*10)/10,mode:n.mode,role:n.role,sq:r?.id,target:n.targetPoint,wpX:Math.round((n.path[n.pathIdx]?.x??0)*10)/10,wpZ:Math.round((n.path[n.pathIdx]?.z??0)*10)/10}),n.stallT=0,n.failReason="")}}else n.stallT=0;n.stuckTimer=0,n.stuckX=s.pos.x,n.stuckZ=s.pos.z}if(r&&r.task==="flank"&&!yl.has(r.id)&&s.pos.z>35&&Math.abs(s.pos.x-2)<28&&(yl.add(r.id),t.stats.southFlankArrivals=(t.stats.southFlankArrivals??0)+1,t.flankLog?.push({t:Math.round(t.time*10)/10,team:s.team,squadId:r.id,x:Math.round(s.pos.x),z:Math.round(s.pos.z),kind:"arrival"})),g){const I=p1(x,y,s,t,n.avoidSign);x=I.x,y=I.z}const b=n.wantJump;n.wantJump=!1;const M=g?x:0,D=g?y:0,G=au(s.pos,s.vel,M,D,m,b,e,.42,i,s.grounded);s.grounded=G.grounded,s.inWater=G.inWater;let R=s.yaw,N=6;if(a&&a.alive&&n.visible?(R=Math.atan2(a.pos.x-s.pos.x,a.pos.z-s.pos.z),N=8.5):a&&a.alive&&n.alertT>0?(R=Math.atan2(a.pos.x-s.pos.x,a.pos.z-s.pos.z),N=11):n.mode==="cover"&&a&&a.alive?(R=Math.atan2(a.pos.x-s.pos.x,a.pos.z-s.pos.z),N=9):g&&(R=Math.atan2(x,y),N=7),s.yaw=rx(s.yaw,R,te(e*N,0,1)),a&&a.alive&&n.visible&&n.nadeThrowT<=0){if(n.reaction<=0){const I=Math.hypot(a.pos.x-s.pos.x,a.pos.z-s.pos.z);if(n.burstCooldown-=e,n.burstLeft<=0&&n.burstCooldown<=0&&(n.burstLeft=I<18?7+Math.floor(Math.random()*5):6+Math.floor(Math.random()*4),n.fireTimer=0),n.burstLeft>0){n.fireTimer-=e;let k=0;for(;n.fireTimer<=0&&n.burstLeft>0&&k++<3;)n.fireTimer+=.12,n.burstLeft--,m1(s,a,t,L||g),n.burstLeft===0&&(n.burstCooldown=I<14?Ft(.28,.52):Ft(.42,.85))}}}else n.burstLeft=0}function Dt(s){const t=document.getElementById(s);if(!t)throw new Error("missing element #"+s);return t}class v1{constructor(t){this.game=t,this.miniCtx=this.miniCanvas.getContext("2d");const e=Dt("flags");U.points.forEach((o,r)=>{const a=document.createElement("div");a.className="flag-token",a.dataset.i=String(r),a.innerHTML=`<span>${o.id}</span><div class="fl-bar"><i></i></div>`,e.appendChild(a);const l=a.querySelector(".fl-bar i");this.flagEls.push({token:a,bar:l,ownerCls:"",barW:-1})}),U.points.forEach((o,r)=>{const a=document.createElement("button");a.className="deploy-marker",a.innerHTML=`<span>${o.id}</span><small>${o.desc}</small>`,a.addEventListener("click",()=>this.game.selectDeploy(r)),this.deployMarkersEl.appendChild(a),this.markerEls.push(a)}),U.points.forEach((o,r)=>{const a=document.createElement("button");a.className="deploy-pt",a.textContent=`${o.id} ${o.desc}`,a.addEventListener("click",()=>this.game.selectDeploy(r)),this.deployPointsEl.appendChild(a),this.dpEls.push(a)});const n=Dt("btn-deploy-home"),i=Dt("btn-deploy-vanguard");this.dpExtra=[n,i],n.addEventListener("click",()=>this.game.selectDeploy(U.deployHome)),i.addEventListener("click",()=>this.game.selectDeploy(U.deployVanguard)),this.btnDeploy.addEventListener("click",()=>this.game.confirmDeploy()),Dt("btn-start").addEventListener("click",()=>this.game.startGame()),Dt("btn-resume").addEventListener("click",()=>this.game.resume()),Dt("btn-again").addEventListener("click",()=>this.game.restart()),Dt("btn-menu").addEventListener("click",()=>this.game.backToMenu())}hud=Dt("hud");tnumBlue=Dt("tnum-blue");tnumRed=Dt("tnum-red");tbarBlue=Dt("tbar-blue");tbarRed=Dt("tbar-red");bleed=Dt("bleed");caps=Dt("caps");crosshair=Dt("crosshair");hitmarker=Dt("hitmarker");killPopupEl=Dt("kill-popup");toastEl=Dt("toast");killfeed=Dt("killfeed");hpFill=Dt("hp-fill");hpNum=Dt("hp-num");wpnName=Dt("wpn-name");ammoMag=Dt("ammo-mag");ammoMax=Dt("ammo-max");reloadBar=Dt("reload-bar");reloadFill=Dt("reload-fill");nadesEl=Dt("nades");viewMode=Dt("view-mode");muteTag=Dt("mute-tag");vignette=Dt("vignette");deathBanner=Dt("death-banner");ticketsEl=Dt("tickets");dmgArcEl=Dt("dmg-arc");scorePopsEl=Dt("score-pops");scoreNum=Dt("score-num");miniCanvas=Dt("minimap");miniCtx;minimapBase=null;dmgArcT=0;scoreSig=-1;pulseKey="";startScreen=Dt("start-screen");pauseScreen=Dt("pause-screen");deployScreen=Dt("deploy-screen");resultScreen=Dt("result-screen");scoreboard=Dt("scoreboard");boardBody=Dt("board-body");deployMarkersEl=Dt("deploy-markers");deployPointsEl=Dt("deploy-points");btnDeploy=Dt("btn-deploy");dpExtra=[];flagEls=[];markerEls=[];dpEls=[];hitT=0;popupT=0;toastT=0;capSig="";capTimer=0;nadeSig="";deployKey="";boardTimer=0;bleedKey="";showToast(t,e=2.6){this.toastEl.textContent=t,this.toastEl.classList.add("show"),this.toastT=e}killPopup(t,e){this.killPopupEl.textContent=t,this.killPopupEl.classList.add("show"),this.killPopupEl.classList.toggle("head",e),this.popupT=1.5}feed(t){const e=document.createElement("div");for(e.className="kf-row",e.innerHTML=t,this.killfeed.prepend(e);this.killfeed.children.length>5;)this.killfeed.lastElementChild?.remove();window.setTimeout(()=>e.remove(),4800)}hitMarker(t){this.hitT=Math.max(this.hitT,.17),this.hitmarker.classList.add("show"),this.hitmarker.classList.toggle("head",t)}damageFlash(){this.vignette.style.opacity="0.95",window.setTimeout(()=>{this.vignette.style.opacity="0"},110)}damageDir(t){const e=this.dmgArcEl.firstElementChild;e&&(e.style.transform=`rotate(${t}rad)`),this.dmgArcEl.classList.remove("show"),this.dmgArcEl.offsetWidth,this.dmgArcEl.classList.add("show"),this.dmgArcT=1.05}scorePop(t,e,n){const i=document.createElement("div");i.className=`score-pop ${n}`;const o=document.createElement("b");o.textContent=t;const r=document.createElement("span");for(r.textContent=e,i.appendChild(o),i.appendChild(r),this.scorePopsEl.appendChild(i);this.scorePopsEl.children.length>5;)this.scorePopsEl.firstElementChild?.remove();window.setTimeout(()=>i.remove(),1750)}nadeWarnEl=Dt("nade-warn");nadeWarnOn=!1;buildMinimapBase(){const{k:e,cx:n,cz:i}=U.scale,o=document.createElement("canvas");o.width=420,o.height=420;const r=o.getContext("2d"),a=d=>420/2+(d-n)*e,l=d=>420/2+(d-i)*e,c=U.features;if(r.fillStyle=U.id==="ridge"?"#31452f":"#33543a",r.fillRect(0,0,420,420),r.beginPath(),c.playPoly.forEach((d,u)=>u===0?r.moveTo(a(d[0]),l(d[1])):r.lineTo(a(d[0]),l(d[1]))),r.closePath(),U.id==="ridge"){const d=r.createLinearGradient(0,0,420,420);d.addColorStop(0,"#7fbf72"),d.addColorStop(.5,"#8cbe6c"),d.addColorStop(1,"#6fae62"),r.fillStyle=d}else{const d=r.createLinearGradient(0,0,420,420);d.addColorStop(0,"#82cb68"),d.addColorStop(.55,"#6fba5b"),d.addColorStop(1,"#5da54f"),r.fillStyle=d}if(r.fill(),r.save(),r.clip(),U.id==="ridge"){const d=[[-145,25,54,"rgba(160, 204, 104, 0.55)"],[-46,-86,46,"rgba(190, 220, 128, 0.7)"],[145,-23,48,"rgba(206, 220, 130, 0.72)"],[43,86,34,"rgba(120, 146, 104, 0.5)"]];for(const[u,f,p,_]of d)r.fillStyle=_,r.beginPath(),r.ellipse(a(u),l(f),p*1.15*e,p*.82*e,.25,0,Math.PI*2),r.fill();r.strokeStyle="#6b5a48",r.lineWidth=3.2*e,r.beginPath();for(let u=-78;u<=236;u+=8){const f=a(u),p=l(_i(u));u===-78?r.moveTo(f,p):r.lineTo(f,p)}r.stroke(),r.strokeStyle="#c9b089",r.lineWidth=.8,r.beginPath();for(let u=-78;u<=236;u+=8){const f=a(u),p=l(_i(u));u===-78?r.moveTo(f,p):r.lineTo(f,p)}r.stroke(),r.lineCap="round",r.lineJoin="round";for(const[u,f]of[[12*e,"#9a917c"],[7.4*e,"#4fb5ea"]]){r.strokeStyle=f,r.lineWidth=u,r.beginPath();for(let p=-150;p<=158;p+=4){const _=a(An(p)),g=l(p);p===-150?r.moveTo(_,g):r.lineTo(_,g)}r.stroke()}r.strokeStyle="rgba(240, 232, 204, 0.9)",r.lineWidth=4;for(const u of c.fords)r.beginPath(),r.moveTo(a(An(u.x)-8),l(u.x)),r.lineTo(a(An(u.x)+8),l(u.x)),r.stroke();r.strokeStyle="rgba(255,255,255,0.18)",r.lineWidth=1.2;for(const[u,f,p]of[[-46,-86,34],[145,-23,36],[-145,25,42]])r.beginPath(),r.ellipse(a(u),l(f),p*1.1*e,p*.8*e,.25,0,Math.PI*2),r.stroke()}else{const d=[[36,"rgba(126, 190, 92, 0.55)"],[28,"rgba(146, 210, 104, 0.7)"],[20,"rgba(168, 224, 120, 0.8)"],[14,"rgba(188, 234, 136, 0.88)"],[10.2,"rgba(210, 244, 158, 0.95)"]];for(const[u,f]of d)r.fillStyle=f,r.beginPath(),r.arc(a(0),l(0),u*e,0,Math.PI*2),r.fill();for(const u of c.mounds)r.fillStyle="rgba(160, 190, 110, 0.55)",r.beginPath(),r.arc(a(u.x),l(u.z),u.r*e,0,Math.PI*2),r.fill();r.lineCap="round",r.lineJoin="round";for(const u of[-1,1])for(const[f,p]of[[12*e,"#e6d3a0"],[6.8*e,"#55b9ec"]]){r.strokeStyle=p,r.lineWidth=f,r.beginPath();let _=!0;for(let g=64;g<=198;g+=3){const m=u*g,x=a(m),y=l(c.streamZ(m));_?(r.moveTo(x,y),_=!1):r.lineTo(x,y)}r.stroke()}for(const u of c.fords)r.strokeStyle="rgba(240, 232, 204, 0.96)",r.lineWidth=5,r.beginPath(),r.moveTo(a(u.x),l(c.streamZ(u.x)-5.2)),r.lineTo(a(u.x),l(c.streamZ(u.x)+5.2)),r.stroke()}r.strokeStyle="rgba(120, 92, 56, 0.8)",r.lineWidth=2.2;for(const d of c.trenches)r.beginPath(),d.pts.forEach((u,f)=>f===0?r.moveTo(a(u[0]),l(u[1])):r.lineTo(a(u[0]),l(u[1]))),r.stroke();r.fillStyle=U.id==="ridge"?"#d76a56":"#d9dee4",r.strokeStyle=U.id==="ridge"?"#7c2f27":"#7d8794",r.lineWidth=1.8;for(const d of c.bridges){const u=a(d.x-d.halfW),f=l(d.z-d.halfL),p=d.halfW*2*e,_=d.halfL*2*e;r.fillRect(u,f,p,_),r.strokeRect(u,f,p,_)}r.strokeStyle=U.id==="ridge"?"#d7b077":"#dcb271";for(const d of c.roads){const u=c.sampleSmooth(d.pts,6);r.lineWidth=Math.max(2.4,d.width*e*.9),r.beginPath(),u.forEach((f,p)=>p===0?r.moveTo(a(f.x),l(f.z)):r.lineTo(a(f.x),l(f.z))),r.stroke()}r.fillStyle=U.id==="ridge"?"#95a0ac":"#8d96a3",r.strokeStyle="rgba(30, 40, 56, 0.55)",r.lineWidth=1.4;for(const d of this.game.world.mapRects){const u=a(d.minX),f=l(d.minZ),p=(d.maxX-d.minX)*e,_=(d.maxZ-d.minZ)*e;r.fillRect(u,f,p,_),r.strokeRect(u,f,p,_)}r.restore(),r.strokeStyle="rgba(255,255,255,0.92)",r.lineWidth=3,r.beginPath(),c.playPoly.forEach((d,u)=>u===0?r.moveTo(a(d[0]),l(d[1])):r.lineTo(a(d[0]),l(d[1]))),r.closePath(),r.stroke();const h=(d,u,f,p,_)=>{r.fillStyle=p,r.beginPath(),r.arc(a(d),l(u),_,0,Math.PI*2),r.fill(),r.fillStyle="#ffffff",r.font="bold 11px Arial, sans-serif",r.textAlign="center",r.textBaseline="middle",r.fillText(f,a(d),l(u)+.5)};U.id==="ridge"?(h(c.tower.x,c.tower.z,"塔","#e0e7ee",8),h(146,-24,"吊","#e6b92e",8)):h(c.tower.x,c.tower.z,"塔","#e6473d",4.5),r.fillStyle="rgba(255,255,255,0.9)",r.font="bold 20px Arial, sans-serif",r.fillText("N",420/2,22),this.minimapBase=o}drawMinimap(){const t=this.game;this.minimapBase||this.buildMinimapBase();const e=this.miniCtx,n=420,{k:i,cx:o,cz:r}=U.scale,a=d=>n/2+(d-o)*i,l=d=>n/2+(d-r)*i;e.drawImage(this.minimapBase,0,0);for(const d of t.grenadeMarkers()){const u=a(d.x),f=l(d.z);if(d.team===It){const p=1-Math.max(0,Math.min(1,d.fuse/1.7));e.strokeStyle=`rgba(255, 70, 60, ${.55+.45*Math.sin(t.time*16)})`,e.lineWidth=2.4,e.beginPath(),e.arc(u,f,5+p*9,0,Math.PI*2),e.stroke(),e.fillStyle="#ff3b30",e.beginPath(),e.arc(u,f,3.2,0,Math.PI*2),e.fill()}else e.fillStyle="#8dff9f",e.beginPath(),e.arc(u,f,3.2,0,Math.PI*2),e.fill()}const c=t.teamSize>12?3.3:4.2;for(const d of t.units)!d.alive||d.isPlayer||d.team!==lt||(e.fillStyle="#a8c8ff",e.beginPath(),e.arc(a(d.pos.x),l(d.pos.z),c,0,Math.PI*2),e.fill());for(const d of t.units){if(!d.alive||d.team!==It)continue;const u=d.spotT>0,f=t.time-d.lastShotTime<1.4;if(!u&&!f)continue;const p=a(d.pos.x),_=l(d.pos.z);u?(e.fillStyle="#ff2d2d",e.beginPath(),e.moveTo(p,_-9),e.lineTo(p-7.5,_+5),e.lineTo(p+7.5,_+5),e.closePath(),e.fill(),e.strokeStyle="rgba(255,255,255,0.95)",e.lineWidth=1.6,e.stroke()):(e.fillStyle="#ff6a58",e.beginPath(),e.arc(p,_,t.teamSize>12?3.6:4.6,0,Math.PI*2),e.fill())}e.font="bold 18px Arial, sans-serif",e.textAlign="center",e.textBaseline="middle";for(let d=0;d<U.points.length;d++){const u=U.points[d],f=t.pointOwner[d],p=a(u.x),_=l(u.z);e.beginPath(),e.arc(p,_,14.5,0,Math.PI*2),e.fillStyle=f===lt?"#2f6bff":f===It?"#f2544a":"#7b8798",e.fill(),e.lineWidth=3,e.strokeStyle=t.contested[d]?"#ffd23f":"rgba(255,255,255,0.9)",e.stroke(),e.fillStyle="#ffffff",e.fillText(u.id,p,_+1)}const h=t.player;if(h.alive&&(t.state==="playing"||t.state==="dead"||t.state==="deploy")){const d=t.playerState.yaw,u=Math.atan2(-Math.cos(d),-Math.sin(d));e.save(),e.translate(a(h.pos.x),l(h.pos.z)),e.rotate(u),e.fillStyle="#ffffff",e.strokeStyle="#1c2430",e.lineWidth=2.2,e.beginPath(),e.moveTo(12,0),e.lineTo(-8,-7.5),e.lineTo(-3.5,0),e.lineTo(-8,7.5),e.closePath(),e.fill(),e.stroke(),e.restore()}}syncPhase(){const t=this.game;this.startScreen.classList.toggle("hidden",t.state!=="menu"),this.resultScreen.classList.toggle("hidden",t.state!=="result"),this.pauseScreen.classList.toggle("hidden",!(t.paused&&t.state!=="menu"&&t.state!=="result")),this.deployScreen.classList.toggle("hidden",t.state!=="deploy"),this.deathBanner.classList.toggle("hidden",t.state!=="dead");const e=t.state==="playing"||t.state==="dead"||t.state==="deploy";this.hud.classList.toggle("hidden",!e),this.hud.classList.toggle("deploy-mode",t.state==="deploy"),this.hud.classList.toggle("dead-mode",t.state==="dead"),this.muteTag.classList.toggle("hidden",!t.sfx.muted),this.crosshair.style.display=t.state==="playing"&&t.player.alive?"block":"none",t.state==="deploy"&&(this.deployKey="",this.capSig=""),(t.state==="deploy"||t.state==="menu"||t.state==="result")&&(this.dmgArcT=0,this.dmgArcEl.classList.remove("show")),this.renderBoard()}boardVisible(t){this.scoreboard.classList.toggle("hidden",!t),t&&this.renderBoard()}renderBoard(){const t=this.game,e=[];e.push('<div class="board-points">'),U.points.forEach((n,i)=>{const o=t.pointOwner[i],r=o===lt?"blue":o===It?"red":"",a=t.contested[i]?" · 争夺":"";e.push(`<div class="board-pt ${r}">${n.id} · ${o===null?"中立":or[o]}${a}</div>`)}),e.push("</div>"),e.push(`<div style="text-align:center;font-size:13px;color:#64748b;font-weight:700;margin-bottom:4px">我方击杀 ${t.units.filter(n=>n.team===lt).reduce((n,i)=>n+i.kills,0)} · 敌方击杀 ${t.units.filter(n=>n.team===It).reduce((n,i)=>n+i.kills,0)}</div>`),e.push('<div class="board-cols">');for(const n of[lt,It]){const i=t.units.filter(o=>o.team===n&&(!o.isPlayer||!0)).sort((o,r)=>r.kills-o.kills||o.deaths-r.deaths);e.push(`<div class="board-col ${n===lt?"blue":"red"}"><h3>${or[n]} · 兵力票 ${Math.ceil(t.tickets[n])}</h3>`),e.push('<table class="board-table"><tr><th>士兵</th><th class="num">击杀</th><th class="num">阵亡</th><th class="num">占点</th></tr>');for(const o of i)e.push(`<tr class="${o.isPlayer?"me":""}"><td>${o.isPlayer?"★ 你":o.name}</td><td class="num">${o.kills}</td><td class="num">${o.deaths}</td><td class="num">${o.captures}</td></tr>`);e.push("</table></div>")}e.push("</div>"),this.boardBody.innerHTML=e.join("")}showResult(t){const e=this.game,n=Dt("result-title");n.textContent=t.win?"胜利！":"战败…",n.classList.toggle("lose",!t.win),Dt("result-sub").textContent=t.reason;const i=Math.max(0,Math.round(e.tickets[lt])),o=Math.max(0,Math.round(e.tickets[It]));Dt("rt-blue").style.width=`${i/ui*100}%`,Dt("rt-red").style.width=`${o/ui*100}%`,Dt("rt-num-blue").textContent=String(i),Dt("rt-num-red").textContent=String(o);const r=Math.floor(t.duration/60),a=Math.floor(t.duration%60),l=e.player;Dt("result-stats").innerHTML=`
      <div class="rs-item"><div class="rs-val">${l.kills}</div><div class="rs-label">击杀</div></div>
      <div class="rs-item"><div class="rs-val">${l.deaths}</div><div class="rs-label">阵亡</div></div>
      <div class="rs-item"><div class="rs-val">${l.captures}</div><div class="rs-label">占点</div></div>
      <div class="rs-item"><div class="rs-val">${e.score}</div><div class="rs-label">得分</div></div>
      <div class="rs-item"><div class="rs-val">${r}:${String(a).padStart(2,"0")}</div><div class="rs-label">用时</div></div>`,this.syncPhase()}update(t){const e=this.game;if(this.hitT>0&&(this.hitT-=t,this.hitT<=0&&this.hitmarker.classList.remove("show")),this.popupT>0&&(this.popupT-=t,this.popupT<=0&&this.killPopupEl.classList.remove("show")),this.toastT>0&&(this.toastT-=t,this.toastT<=0&&this.toastEl.classList.remove("show")),this.dmgArcT>0&&(this.dmgArcT-=t,this.dmgArcT<=0&&this.dmgArcEl.classList.remove("show")),!(e.state==="playing"||e.state==="dead"||e.state==="deploy"))return;const i=Math.max(0,Math.round(e.tickets[lt])),o=Math.max(0,Math.round(e.tickets[It]));this.tnumBlue.textContent!==String(i)&&(this.tnumBlue.textContent=String(i)),this.tnumRed.textContent!==String(o)&&(this.tnumRed.textContent=String(o)),this.tbarBlue.style.width=`${i/ui*100}%`,this.tbarRed.style.width=`${o/ui*100}%`;const r=i>0&&i<Sh,a=o>0&&o<Sh,l=`${r}${a}`;l!==this.pulseKey&&(this.pulseKey=l,this.ticketsEl.classList.toggle("pulse-low",r||a),this.ticketsEl.classList.toggle("pulse-low-blue",r),this.ticketsEl.classList.toggle("pulse-low-red",a)),this.scoreSig!==e.score&&(this.scoreSig=e.score,this.scoreNum.textContent=String(e.score)),e.state!=="deploy"&&this.drawMinimap();let c=0,h=0;for(let E=0;E<U.points.length;E++){const T=this.flagEls[E],P=e.pointOwner[E];P===lt?c++:P===It&&h++;const b=`flag-token${P===lt?" owner-blue":P===It?" owner-red":""}${e.contested[E]?" contested":""}`;T.ownerCls!==b&&(T.token.className=b,T.ownerCls=b);const M=e.capTeam[E],D=e.control[E];let G=0;if(M!==null){const R=M===lt?(D+1)/2:(1-D)/2;G=Math.round(Math.max(0,Math.min(1,R))*100)}T.barW!==G&&(T.bar.style.width=`${G}%`,T.bar.style.background=M===It?"#ffb03a":"#ffd23f",T.barW=G)}let d=`双方据点 ${c} : ${h}`,u="";c>h?(d=`蓝队据点领先 ${c}:${h} · 红队每 2 秒 -${c-h} 票`,u="bleed-blue"):h>c&&(d=`红队据点领先 ${h}:${c} · 蓝队每 2 秒 -${h-c} 票`,u="bleed-red");const f=d+u;f!==this.bleedKey&&(this.bleedKey=f,this.bleed.textContent=d,this.bleed.className=u);let p=!1;if(e.state==="playing"&&e.player.alive){for(const E of e.grenadeMarkers())if(E.team===It&&Math.hypot(E.x-e.player.pos.x,E.z-e.player.pos.z)<13){p=!0;break}}if(p!==this.nadeWarnOn&&(this.nadeWarnOn=p,this.nadeWarnEl.classList.toggle("show",p)),this.capTimer-=t,this.capTimer<=0){this.capTimer=.1;const E=[];let T="";for(let P=0;P<U.points.length;P++){const b=e.control[P],M=e.capTeam[P],D=U.points[P];if(e.contested[P])E.push(`<div class="cap-row contested">⚔ ${D.id} ${D.desc} · 争夺中</div>`),T+=`c${P}|`;else if(M!==null){const G=M===lt?(b+1)/2:(1-b)/2;if(G>.004&&G<.996){const R=Math.round(G*100),N=M===lt?"blue":"red";E.push(`<div class="cap-row ${N}">${or[M]}占领 ${D.id} ${D.desc}<div class="cap-bar"><i style="width:${R}%"></i></div>${R}%</div>`),T+=`${P}${M}${R}|`}}}E.length>3&&(E.length=3),T!==this.capSig&&(this.capSig=T,this.caps.innerHTML=E.join(""))}e.state==="playing"&&e.player.alive&&(this.crosshair.style.setProperty("--gap",`${e.playerState.gap.toFixed(1)}px`),this.crosshair.style.opacity=e.playerState.chuting?"0":"1");const _=e.player,g=Math.max(0,Math.round(_.health));this.hpFill.style.width=`${g}%`,this.hpFill.classList.toggle("low",g<=35),this.hpNum.textContent!==String(g)&&(this.hpNum.textContent=String(g));const m=e.playerState,x=en[m.weapon];this.wpnName.textContent!==x.name&&(this.wpnName.textContent=x.name);const y=m.ammo[m.weapon];if(this.ammoMag.textContent!==String(y)&&(this.ammoMag.textContent=String(y)),this.ammoMax.textContent!==String(x.magSize)&&(this.ammoMax.textContent=String(x.magSize)),this.ammoMag.classList.toggle("low",y<=Math.ceil(x.magSize*.25)),m.reloading){this.reloadBar.classList.remove("hidden");const E=1-Math.max(0,m.reloadT)/m.reloadTotal;this.reloadFill.style.width=`${Math.round(E*100)}%`}else this.reloadBar.classList.contains("hidden")||this.reloadBar.classList.add("hidden");const v=`${m.grenades}`;if(v!==this.nadeSig){this.nadeSig=v;let E="";for(let T=0;T<3;T++)E+=`<span class="nade-dot${T<m.grenades?"":" empty"}"></span>`;this.nadesEl.innerHTML=E}const L=m.view==="fps"?"FPS":"TPS";this.viewMode.textContent!==L&&(this.viewMode.textContent=L),e.state==="deploy"?this.updateDeploy():this.scoreboard.classList.contains("hidden")||(this.boardTimer-=t,this.boardTimer<=0&&(this.boardTimer=.4,this.renderBoard()))}updateDeploy(){const t=this.game,e=window.innerWidth,n=window.innerHeight;t.engine.camera;const i={x:0,y:0,z:0};let o=`${t.deploySelection}|`;for(let r=0;r<U.points.length;r++){const a=U.points[r];t.engine.camera.position.clone();const l=t.projectPoint(a.x,a.y+1.5,a.z,i),c=this.markerEls[r];c.style.left=`${Math.round(l.x*e)}px`,c.style.top=`${Math.round(l.y*n)}px`;const h=t.pointOwner[r],d=t.canDeployAt(r),u=t.deploySelection===r,f=`deploy-marker${h===lt?" owner-blue":h===It?" owner-red":""}${d?"":" locked"}${u?" selected":""}`;c.className!==f&&(c.className=f);const p=this.dpEls[r],_=`deploy-pt${h===lt?" owner-blue":h===It?" owner-red":""}${d?"":" locked"}${u?" selected":""}`;p.className!==_&&(p.className=_),p.disabled=!d,o+=`${h},${d},${u};`}if(o!==this.deployKey){this.deployKey=o,this.btnDeploy.disabled=t.deploySelection<0||!t.canDeployAt(t.deploySelection);for(const[a,l]of[[U.deployHome,this.dpExtra[0]],[U.deployVanguard,this.dpExtra[1]]])l.classList.toggle("selected",t.deploySelection===a),o+=`${a},${t.deploySelection===a};`;const r=t.deploySelection;this.btnDeploy.textContent=r>=0?`部署 → ${t.deployLabel(r)}`:"空降部署"}}}const ma=3,y1=18;function M1(){return{view:"fps",yaw:-Math.PI/2,pitch:0,ads:!1,adsAmt:0,weapon:"rifle",ammo:{rifle:en.rifle.magSize,pistol:en.pistol.magSize},cooldown:{rifle:0,pistol:0},reloading:!1,reloadT:0,reloadTotal:1,reloadWeapon:"rifle",switchT:0,grenades:3,grenadeCooldown:0,shake:0,bobPhase:0,bobAmt:0,chuting:!1,sprinting:!1,gap:9,recoilKick:0,swayX:0,swayY:0,lookDX:0,lookDY:0,startle:0,recoilDebtPitch:0,recoilDebtYaw:0,spotCooldown:0,crouch:!1,crouchAmt:0,nadeHold:!1,nadeHoldT:0,nadeRegen:0}}const b1=["你","阿蓝","小钴","布丁","铁蛋","豆芽","蓝胖","闪电","糯米","雷达","小弯","海盐"],S1=["红胡子","番茄","辣条","小椒","炭头","年糕","辣酱","火苗","红桃","铁锤","赤豆","辣椒"],pn=new A,ga=new A,_a=new A,xa=new A,va=new A(0,0,0);function w1(s,t,e,n,i,o){const r=s.x-e,a=s.y-n,l=s.z-i,c=r*t.x+a*t.y+l*t.z,h=r*r+a*a+l*l-o*o,d=c*c-h;if(d<0)return null;const u=-c-Math.sqrt(d);return u>.02?u:null}function E1(s,t,e,n,i,o,r){const a=s.x-e,l=s.z-n,c=t.x*t.x+t.z*t.z;if(c<1e-9)return null;const h=2*(a*t.x+l*t.z),d=a*a+l*l-i*i,u=h*h-4*c*d;if(u<0)return null;const f=Math.sqrt(u);let p=(-h-f)/(2*c);if(p<=.02)return null;const _=s.y+t.y*p;return _>=o&&_<=r?p:null}class T1{constructor(t){this.canvas=t,this.engine=new lx(t);const e=new URLSearchParams(location.search);this.mapId=e.get("map")==="ridge"?"ridge":"valley";const n=parseInt(e.get("size")||"",10),i=e.get("swap")==="1"&&this.mapId==="ridge";iu(this.mapId,i),this.teamSize=n===12||n===24?n:U.teamSizeDefault,this.world=this.mapId==="ridge"?new Nx(this.engine.scene):new Ax(this.engine.scene),this.control=[...U.initialControl],this.pointOwner=U.points.map((o,r)=>U.initialControl[r]>.5?lt:U.initialControl[r]<-.5?It:null),this.contested=U.points.map(()=>!1),this.capTeam=U.points.map(()=>null),this.effects=new Vx(this.engine.scene),this.grenades=new Wx(this.engine.scene),this.hud=new v1(this),this.initNadePreview(),this.initOverlayPools(),this.prevBubble=new Array(this.teamSize*2).fill(0),this.engine.onUnlock=()=>{this.state==="playing"&&!this.paused&&this.pause()},this.vm=Qx(),this.vm.group.rotation.y=Math.PI,this.vm.group.scale.setScalar(.78),this.vmRoot.add(this.vm.group),this.engine.camera.add(this.vmRoot),this.vmRoot.visible=!1,this.buildUnits(),this.aiCtx={world:this.world,units:this.units,time:0,control:this.control,pointOwner:this.pointOwner,contested:this.contested,getPathToPoint:(o,r,a,l,c)=>U.getPathToPoint(o,r,a,l,c),teamSize:this.teamSize,aiShoot:(o,r,a)=>this.aiShoot(o,r,a),stats:{coverEntries:0,peeks:0,coverFails:0,crouchHides:0,entrySwitches:0,stuckEvents:0,routeFails:0,flankDispatches:0,reinforceEvents:0,guardAssigns:0,southFlankArrivals:0},coverClaims:new Int32Array(this.world.coverPoints.length).fill(-1),throwGrenade:(o,r,a)=>this.aiThrowGrenade(o,r,a),activeGrenades:()=>this.grenadeMarkers(),onSquadEvent:o=>{if(o.team===lt){if(o.type==="reinforce"){const r=`reinf:${o.pointIdx}`;if(this.time-(this.squadNotifyT.get(r)??-99)<3.5)return;this.squadNotifyT.set(r,this.time);const a=U.points[o.pointIdx];this.hud.feed(`<b style="color:#ff7b6b">${a.id} ${a.desc} 遭反攻</b> · ${o.count} 名队友回援`),this.hud.showToast(`${a.id} 遭反攻 · ${o.count} 名队友回援`,2.6)}else if(o.type==="guard"){const r=`guard:${o.pointIdx}`;if(this.time-(this.squadNotifyT.get(r)??-99)<8)return;this.squadNotifyT.set(r,this.time);const a=U.points[o.pointIdx];this.hud.feed(`<b style="color:#8fd3ff">${a.id} ${a.desc}</b> 已占 · 留人守来路`)}else if(o.type==="flank"){const r=`flank:${o.pointIdx}`;if(this.time-(this.squadNotifyT.get(r)??-99)<8)return;this.squadNotifyT.set(r,this.time),this.hud.feed('<b style="color:#ffd24a">北线受阻</b> · 蓝队小队正在南线绕后')}}}},this.squadNotifyT=new Map,this.resetMatch(),this.state="menu",this.hud.syncPhase(),this.engine.start((o,r)=>this.frame(o,r))}engine;world;mapId="valley";teamSize=12;effects;grenades;sfx=new yr;hud;state="menu";paused=!1;timeScale=1;tickets=[ui,ui];control=[];pointOwner=[];contested=[];capTeam=[];bleedTimer=0;matchTime=0;time=0;units=[];player;playerState=M1();aiCtx;squadNotifyT=new Map;corpses=[];freeRigs=[[],[]];deathTimer=0;deathCorpse=null;deathOrbit=0;lastKiller="";killerId=-1;deploySelection=-1;score=0;aimPoint=new A;aimPointValid=!1;tpsCamDist=99;tpsSelfHidden=!1;lastLaunch=null;bubbleTotal=0;dmgArcAngle=0;dmgArcT=0;prevBubble=[];spotPool=[];nadeDots=[];nadeDotMat=new Le({color:16769126,transparent:!0,opacity:.92,depthTest:!1,depthWrite:!1});nadeRing;nadeWarnRings=[];nadeLandPos=new A;nadeLandValid=!1;nadePreviewOn=!1;chainDepth=0;nadeTickT=0;bubblePool=[];bubbleMats=new Map;vmRoot=new Me;vm;boardOpen=!1;godMode=!1;buildUnits(){const t=this.teamSize;for(let e=0;e<t*2;e++){const n=e<t?lt:It,i=e===0,o={id:e,team:n,isPlayer:i,name:n===lt?b1[e]??"蓝兵"+e:S1[e-t]??"红兵"+(e-t),pos:new A,vel:new A,yaw:n===lt?Math.PI/2:-Math.PI/2,health:100,alive:!0,spawnProtect:0,grounded:!0,inWater:!1,rig:null,walkPhase:0,moveAmt:0,recoil:0,startle:0,animTime:Math.random()*10,flashTimer:0,aimPitch:0,isChuting:!1,crouched:!1,kills:0,deaths:0,captures:0,lastDamageTime:-99,lastShotTime:-99,respawnTimer:0,bubbleText:"",bubbleT:0,spotT:0,ai:i?null:o1()};this.units.push(o)}this.player=this.units[0]}initNadePreview(){const t=new cn(.085,6,5);for(let i=0;i<30;i++){const o=new bt(t,this.nadeDotMat);o.visible=!1,o.renderOrder=32,o.frustumCulled=!1,this.engine.scene.add(o),this.nadeDots.push(o)}const e=new jn(1.55,1.95,32);e.rotateX(-Math.PI/2),this.nadeRing=new bt(e,new Le({color:6094730,transparent:!0,opacity:.9,side:De,depthTest:!1,depthWrite:!1})),this.nadeRing.visible=!1,this.nadeRing.renderOrder=31,this.nadeRing.frustumCulled=!1,this.engine.scene.add(this.nadeRing);const n=new jn(.94,1,40);n.rotateX(-Math.PI/2);for(let i=0;i<4;i++){const o=new bt(n,new Le({color:16726832,transparent:!0,opacity:.7,depthWrite:!1}));o.visible=!1,o.renderOrder=29,o.frustumCulled=!1,this.engine.scene.add(o),this.nadeWarnRings.push(o)}}initOverlayPools(){const t=new Hi(.36,.66,4);t.rotateX(Math.PI);const e=new Le({color:16723245,depthTest:!1,depthWrite:!1,transparent:!0,opacity:.96});for(let n=0;n<12;n++){const i=new bt(t,e);i.visible=!1,i.renderOrder=30,i.frustumCulled=!1,this.engine.scene.add(i),this.spotPool.push(i)}for(let n=0;n<10;n++){const i=new zl(new co({transparent:!0,depthWrite:!1}));i.visible=!1,i.renderOrder=25,this.engine.scene.add(i),this.bubblePool.push(i)}}bubbleMat(t){let e=this.bubbleMats.get(t);if(!e){const n=document.createElement("canvas");n.width=256,n.height=128;const i=n.getContext("2d");i.fillStyle="rgba(255,255,255,0.96)",i.strokeStyle="#1c2430",i.lineWidth=8,i.beginPath();const o=26;i.moveTo(22+o,14),i.arcTo(234,14,234,90,o),i.arcTo(234,90,22,90,o),i.arcTo(22,90,22,14,o),i.arcTo(22,14,234,14,o),i.closePath(),i.fill(),i.stroke(),i.beginPath(),i.moveTo(100,88),i.lineTo(128,120),i.lineTo(150,88),i.closePath(),i.fillStyle="rgba(255,255,255,0.96)",i.fill(),i.strokeStyle="#1c2430",i.stroke(),i.fillStyle="#1c2430",i.font='bold 50px "Microsoft YaHei", Arial, sans-serif',i.textAlign="center",i.textBaseline="middle",i.fillText(t,128,54);const r=new Ul(n);r.colorSpace=$e;const a=new co({map:r,transparent:!0,depthWrite:!1}),l=t.length<=1?.95:.72+t.length*.42;e={mat:a,w:l,h:l*.5},this.bubbleMats.set(t,e)}return e}acquireRig(t){const n=this.freeRigs[t].pop();if(n)return n.root.visible=!0,n;const i=jx(t,"rifle");return this.engine.scene.add(i.root),i}releaseRig(t){ec(t),t.root.visible=!1,this.freeRigs[t.team].push(t)}baseSpawn(t,e){if(this.mapId==="ridge"){const n=U.teamHome[t],i=e%12-5.5;return{x:n.x+(n.x<0?9:-9),z:n.z+i*.9}}return t===lt?{x:-183,z:-4+(e%11-5)*.85}:{x:183,z:6+(e%12-5.5)*.85}}findSpawn(t,e,n,i,o=1.3){for(let a=0;a<24;a++){const l=Math.random()*Math.PI*2,c=o+Math.sqrt(Math.random())*n,h=t+Math.cos(l)*c,d=e+Math.sin(l)*c,u=U.groundHeight(h,d);if(!(i!==void 0&&Math.abs(u-i)>1.4)&&!this.world.isBlocked(h,d,.62,u)&&U.inBounds(h,d,1.5))return new A(h,u,d)}const r=t+(t<=0?2.4:-2.4);return new A(r,U.groundHeight(r,e+1.5),e+1.5)}resetMatch(){this.sfx.resume(),this.effects.clear(),this.grenades.clear();for(const e of this.world.explosives)e.alive=!0,e.mesh.visible=!0;this.chainDepth=0,this.aiCtx.stats.coverEntries=0,this.aiCtx.stats.peeks=0,this.aiCtx.stats.coverFails=0,this.aiCtx.stats.crouchHides=0,this.aiCtx.stats.entrySwitches=0,this.aiCtx.stats.stuckEvents=0,this.aiCtx.stats.routeFails=0,this.aiCtx.stats.flankDispatches=0,this.aiCtx.stats.reinforceEvents=0,this.aiCtx.stats.guardAssigns=0,this.aiCtx.stats.southFlankArrivals=0,this.aiCtx.stats.routeKeeps=0,this.aiCtx.coverClaims.fill(-1),this.squadNotifyT.clear();for(const e of this.corpses)pa(e),this.releaseRig(e.rig);this.corpses.length=0,this.deathCorpse=null;for(const e of this.units)e.rig&&(this.releaseRig(e.rig),e.rig=null);this.tickets[0]=ui,this.tickets[1]=ui,this.bleedTimer=0,this.matchTime=0,this.time=0,this.timeScale=1,this.deathTimer=0,this.deploySelection=-1,this.lastKiller="",this.killerId=-1,this.score=0,this.aimPointValid=!1,this.tpsCamDist=99,this.tpsSelfHidden=!1,this.lastLaunch=null,this.bubbleTotal=0,this.dmgArcAngle=0,this.dmgArcT=0;for(let e=0;e<this.prevBubble.length;e++)this.prevBubble[e]=0;for(let e=0;e<U.points.length;e++)this.control[e]=U.initialControl[e],this.pointOwner[e]=U.initialControl[e]>.5?lt:U.initialControl[e]<-.5?It:null,this.contested[e]=!1,this.capTeam[e]=null;for(const e of this.units){if(e.alive=!0,e.health=100,e.vel.set(0,0,0),e.kills=0,e.deaths=0,e.captures=0,e.lastDamageTime=-99,e.lastShotTime=-99,e.respawnTimer=0,e.spawnProtect=1.2,e.grounded=!0,e.inWater=!1,e.walkPhase=0,e.moveAmt=0,e.recoil=0,e.startle=0,e.flashTimer=0,e.aimPitch=0,e.isChuting=!1,e.crouched=!1,e.animTime=Math.random()*10,e.bubbleText="",e.bubbleT=0,e.spotT=0,e.isPlayer){const i=U.teamHome[lt],o=this.mapId==="ridge"?{x:i.x+(i.x<0?36:-36),z:i.z+(i.x<0?5:-5)}:{x:-184,z:-4},r=this.findSpawn(o.x,o.z,.05,U.terrainHeight(o.x,o.z),.05);e.pos.copy(r),e.yaw=i.x<0?Math.PI/2:-Math.PI/2}else{const i=lu(e.id,this.teamSize);if(i.squadIdx===0){const o=U.vanguardRally[i.team],r=i.slot%2===0?-1:1,a=this.findSpawn(o.x+(i.slot-1.5)*1.8,o.z+r*1.8,1.4,U.terrainHeight(o.x,o.z),.4);e.pos.copy(a),e.yaw=i.team===lt?Math.PI/2:-Math.PI/2}else{const o=this.baseSpawn(e.team,i.squadIdx*4+i.slot),r=this.findSpawn(o.x,o.z,.65,U.terrainHeight(o.x,o.z),.55);e.pos.copy(r),e.yaw=e.team===lt?Math.PI/2:-Math.PI/2}}const n=this.acquireRig(e.team);fs(n,"rifle"),n.chute.visible=!1,n.root.position.copy(e.pos),n.root.rotation.y=e.yaw,n.root.scale.set(1,1,1),n.root.visible=!0,e.rig=n}const t=this.playerState;t.yaw=-Math.PI/2,t.pitch=0,t.ads=!1,t.adsAmt=0,t.weapon="rifle",t.ammo.rifle=en.rifle.magSize,t.ammo.pistol=en.pistol.magSize,t.cooldown.rifle=0,t.cooldown.pistol=0,t.reloading=!1,t.reloadT=0,t.switchT=0,t.grenades=ma,t.grenadeCooldown=0,t.nadeHold=!1,t.nadeHoldT=0,t.nadeRegen=0,this.nadePreviewOn=!1,this.setNadePreview(!1),t.shake=0,t.bobAmt=0,t.chuting=!1,t.sprinting=!1,t.gap=9,t.recoilKick=0,t.lookDX=0,t.lookDY=0,t.startle=0,t.recoilDebtPitch=0,t.recoilDebtYaw=0,t.spotCooldown=0,t.crouch=!1,t.crouchAmt=0,this.player.rig&&fs(this.player.rig,"rifle"),this.aiCtx.time=0,this.aiCtx.contested!==this.contested&&(this.aiCtx.contested=this.contested),d1(this.aiCtx);for(const e of this.units)e.isPlayer||Jh(e,this.aiCtx);this.engine.input.reset()}startGame(){this.sfx.init(),this.sfx.ui(),this.resetMatch(),this.state="playing",this.paused=!1,this.timeScale=1,this.engine.input.reset(),this.hud.syncPhase(),this.hud.showToast(this.mapId==="ridge"?"抢下 A～E 五座据点，把红队 250 票打空！C 双层渠桥是胜负手":"抢下 A～D 四座据点，把红队 250 票打空！G 按住瞄准手雷落点",3.4),this.engine.requestLock()}restart(){this.sfx.init(),this.sfx.ui(),this.resetMatch(),this.state="playing",this.paused=!1,this.timeScale=1,this.engine.input.reset(),this.hud.syncPhase(),this.hud.showToast(this.mapId==="ridge"?"新一局开始！A～E 五座据点重新洗牌":"新一局开始！A～D 四座据点重新洗牌",2.6),this.engine.requestLock()}backToMenu(){this.sfx.ui(),this.resetMatch(),this.state="menu",this.paused=!1,this.engine.exitLock(),this.hud.syncPhase()}pause(){this.state!=="playing"||this.paused||(this.paused=!0,this.engine.input.reset(),this.hud.syncPhase(),this.engine.exitLock())}resume(){this.paused&&(this.sfx.init(),this.sfx.ui(),this.paused=!1,this.engine.input.reset(),this.engine.requestLock(),this.hud.syncPhase())}canDeployAt(t){return t===U.deployHome||t===U.deployVanguard?!0:t<0||t>=U.points.length?!1:this.pointOwner[t]===lt}deployLabel(t){return t===U.deployHome?"西关基地":t===U.deployVanguard?"与前锋同行（安全集结点）":t>=0&&t<U.points.length?`${U.points[t].id} ${U.points[t].desc}`:""}selectDeploy(t){if(this.state==="deploy"){if(!this.canDeployAt(t)){this.hud.showToast("只能空降到我方已占据点",1.6);return}this.deploySelection=t,this.sfx.ui()}}confirmDeploy(){if(this.state!=="deploy")return;const t=this.deploySelection;if(t<0||!this.canDeployAt(t))return;const e=t===U.deployHome,n=t===U.deployVanguard,i=!e&&!n,o=i?U.points[t]:null,r=this.player,a=this.playerState;let l;const c=this.mapId==="ridge"?{x:-214,z:38}:{x:-184,z:-4};if(e?l=this.findSpawn(c.x,c.z,1.2,U.terrainHeight(c.x,c.z),.5):n?l=this.findSpawn(U.vanguardRally[0].x,U.vanguardRally[0].z,2.6,U.terrainHeight(U.vanguardRally[0].x,U.vanguardRally[0].z),1.2):l=this.findSpawn(o.x,o.z,4.2,o.y,1.6),r.pos.copy(l),i&&(r.pos.y=l.y+24),r.vel.set(0,0,0),r.alive=!0,r.health=100,r.spawnProtect=i?4.8:n?3.2:2.4,r.grounded=!i,r.isChuting=i,r.startle=0,r.recoil=0,r.moveAmt=0,r.crouched=!1,a.crouch=!1,a.crouchAmt=0,e||n)a.yaw=-Math.PI/2,a.pitch=0;else{const d=-l.x,u=-l.z,f=Math.hypot(d,u)||1;a.yaw=Math.atan2(-d/f,-u/f),a.pitch=-.1}a.chuting=i,a.sprinting=!1,a.ads=!1,a.adsAmt=0,a.reloading=!1,a.switchT=0,a.nadeHold=!1,a.nadeHoldT=0,a.ammo.rifle=en.rifle.magSize,a.ammo.pistol=en.pistol.magSize,a.grenades=ma,a.grenadeCooldown=0,a.shake=0,a.bobAmt=0;const h=this.acquireRig(lt);fs(h,a.weapon),h.chute.visible=i,h.root.position.copy(r.pos),h.root.rotation.y=r.yaw,h.root.scale.set(1,1,1),h.root.visible=!0,r.rig=h,this.state="playing",this.paused=!1,this.timeScale=1,this.sfx.init(),this.sfx.deploy(),this.hud.showToast(`部署 → ${this.deployLabel(t)}`,2.4),this.hud.syncPhase(),this.engine.requestLock()}projectPoint(t,e,n,i){return pn.set(t,e,n).project(this.engine.camera),i.x=(pn.x+1)/2,i.y=(1-pn.y)/2,i.z=pn.z,i}frame(t,e){const n=this.engine.input,i=t*this.timeScale;if(this.noteFrame(t),this.handleGlobalKeys(),this.world.setCloudsHidden(this.state==="deploy"),this.state!=="playing"&&this.nadePreviewOn&&this.setNadePreview(!1),this.state==="menu"){n.captureMouse=!1,this.orbitCamera(e,.055,205,86,52),this.engine.updateShadow(va),this.world.update(e),this.updateWorldVisuals(e),this.vmRoot.visible=!1,n.endFrame(),this.hud.update(t);return}if(this.state==="result"){n.captureMouse=!1,this.orbitCamera(e,.07,214,92,50),this.engine.updateShadow(va),this.world.update(e),this.updateWorldVisuals(e),this.updateCorpses(i),this.effects.update(i),this.vmRoot.visible=!1;for(const o of this.units)o.alive&&o.rig&&this.syncRigAlive(o,0,e);n.endFrame(),this.hud.update(t);return}if(this.paused){n.captureMouse=!1,n.endFrame(),this.hud.update(t);return}if(this.state==="playing"&&n.pressed("Escape")){this.pause(),n.endFrame(),this.hud.update(t);return}n.captureMouse=this.state==="playing"&&this.engine.aimReady,this.state==="dead"?(this.deathTimer+=t,this.updateSim(i,e),this.updateDeathCamera(t),this.vmRoot.visible=!1,this.deathTimer>=H_&&this.enterDeploy()):this.state==="deploy"?(this.updateSim(i,e),this.updateDeployCamera(),this.vmRoot.visible=!1):(this.handlePlayerInput(t,i),this.updateSim(i,e),this.updatePlayerCamera(t)),this.world.update(e),this.updateWorldVisuals(e),n.endFrame(),this.hud.update(t)}handleGlobalKeys(){const t=this.engine.input;if(t.pressed("KeyM")){const n=this.sfx.toggleMute();this.hud.showToast(n?"已静音（按 M 恢复）":"声音已开启",1.4),this.hud.syncPhase()}(this.state==="playing"||this.state==="dead"||this.state==="deploy")&&t.isDown("Tab")?this.boardOpen||(this.boardOpen=!0,this.hud.boardVisible(!0)):this.boardOpen&&(this.boardOpen=!1,this.hud.boardVisible(!1))}setFov(t){const e=this.engine.camera;Math.abs(e.fov-t)>.02&&(e.fov=t,e.updateProjectionMatrix())}setFog(t,e){const n=this.engine.scene.fog;n&&(n.near!==t||n.far!==e)&&(n.near=t,n.far=e)}orbitCamera(t,e,n,i,o){const r=this.engine.camera;this.setFov(o),this.setFog(160,520),r.position.set(Math.cos(t*e)*n,i,Math.sin(t*e)*n),r.lookAt(0,2,-4)}updatePlayerCamera(t){const e=this.playerState,n=this.player,i=this.engine.camera,o=e.chuting?"tps":e.view,r=en[e.weapon];this.setFov(Yt(Fd,r.adsFov+(o==="tps"?10:0),e.adsAmt)),this.setFog(130,420);const a=e.shake,l=Math.cos(e.yaw),c=-Math.sin(e.yaw),h=1-e.adsAmt*.7,d=Math.sin(e.bobPhase*2)*.036*e.bobAmt*h,u=Math.cos(e.bobPhase)*.028*e.bobAmt*h,f=n.pos.y+Ys-.52*e.crouchAmt;if(o==="fps")this.tpsCamDist=99,this.tpsSelfHidden=!1,this.aimPointValid=!1,i.position.set(n.pos.x+l*u+(Math.random()-.5)*a*.14,f+d+(Math.random()-.5)*a*.14,n.pos.z+c*u+(Math.random()-.5)*a*.14),i.rotation.set(e.pitch+(Math.random()-.5)*a*.035,e.yaw+(Math.random()-.5)*a*.035,0,"YXZ");else{const p=Math.cos(e.pitch),_=Math.sin(e.pitch),g=-Math.sin(e.yaw)*p,m=_,x=-Math.cos(e.yaw)*p,y=pn.set(n.pos.x,n.pos.y+1.25-.4*e.crouchAmt+d*.6,n.pos.z),v=ga.set(y.x-g*4.2+l*.85,y.y-m*4.2+.45,y.z-x*4.2+c*.85),L=_a.subVectors(v,y),E=L.length();let T=v.x,P=v.y,b=v.z,M=E;if(E>.001){L.multiplyScalar(1/E);const G=this.world.raycast(y,L,E+.2),R=G?Math.max(.55,G.t-.3):E;M=R,T=y.x+L.x*R,P=y.y+L.y*R,b=y.z+L.z*R}const D=this.world.ground(T,b)+.32;P<D&&(P=D),i.position.set(T+(Math.random()-.5)*a*.12,P+(Math.random()-.5)*a*.12,b+(Math.random()-.5)*a*.12),i.rotation.set(e.pitch+(Math.random()-.5)*a*.028,e.yaw+(Math.random()-.5)*a*.028,0,"YXZ"),this.tpsCamDist=M,this.tpsSelfHidden=M<ox,n.rig&&!e.chuting&&(n.rig.root.visible=!this.tpsSelfHidden)}this.vmRoot.visible=o==="fps"&&n.alive,o==="fps"&&this.updateViewmodel(t),this.engine.updateShadow(n.pos)}updateViewmodel(t){const e=this.playerState;this.vm.rifle.visible=e.weapon==="rifle",this.vm.pistol.visible=e.weapon==="pistol";const n=e.adsAmt,i=n>.5;for(const m of this.vm.adsHidden)m.visible=!i;const o=e.weapon==="rifle"?-.113:-.102,r=e.weapon==="rifle"?-.66:-.52;let a=Yt(.26,0,n),l=Yt(-.25,o,n),c=Yt(-.56,r,n);const h=e.bobAmt*(1-n*.8);a+=Math.cos(e.bobPhase)*.014*h,l+=Math.abs(Math.sin(e.bobPhase))*.012*h-Math.sin(e.bobPhase*2)*.006*h,e.sprinting&&(a-=.03,l-=.05),c+=e.recoilKick*.07;const d=e.reloading?Math.sin(nn(1-e.reloadT/e.reloadTotal)*Math.PI):0,u=nn(e.switchT/.38);l-=d*.15+u*.22,this.vmRoot.position.set(a,l,c);const f=1-n*.65;e.swayX=Wn(e.swayX,te(-e.lookDX*6e-4,-.05,.05)*f,t*.4),e.swayY=Wn(e.swayY,te(-e.lookDY*6e-4,-.05,.05)*f,t*.4),this.vmRoot.rotation.set(-e.recoilKick*.075+d*.55+u*.5+(e.sprinting?-.2:0)+te(e.pitch,-.7,.7)*.1,Yt(.045,0,n)+(e.sprinting?.32:0)+e.swayX,d*.35+e.swayX*.6);const p=en[e.weapon],_=this.vm.flashes[e.weapon],g=e.weapon==="rifle"?"pistol":"rifle";if(this.vm.flashes[g].visible=!1,this.player.flashTimer>0){_.visible=!0,_.rotation.z=Math.random()*6.28,_.scale.setScalar((p.id==="rifle"?1:.72)*Ft(.8,1.25));const m=this.vm.flashMats[e.weapon==="rifle"?0:1];m&&(m.opacity=.95)}else _.visible=!1}updateDeathCamera(t){const e=this.engine.camera;this.setFov(60),this.setFog(130,420);const n=this.deathCorpse,i=n?n.pos:this.player.pos,o=this.killerId>=0?this.units[this.killerId]:null;let r=!1;if(o&&o!==this.player&&o.alive){const a=o.pos.x-i.x,l=o.pos.z-i.z,c=Math.hypot(a,l)||1,h=a/c,d=l/c;this.deathOrbit+=t*.16;for(const u of[1,-1]){let f=-d*u,p=h*u;f*i.x+p*i.z<0&&(f=-f,p=-p);const _=4.7+Math.sin(this.deathOrbit)*.45,g=i.x+f*_-h*1.9,m=i.z+p*_-d*1.9;if(!U.inBounds(g,m,1))continue;const x=this.world.ground(g,m)+1.35,y=Math.max(i.y+2.35,x);if(this.world.isBlocked(g,m,.35,y-.6))continue;e.position.set(g,y,m);const v=Math.min(c,10)*.36;e.lookAt(i.x+h*v,i.y+.85,i.z+d*v),r=!0;break}}if(!r){this.deathOrbit+=t*.34;const a=i.x+Math.cos(this.deathOrbit)*5.4,l=i.z+Math.sin(this.deathOrbit)*5.4,c=Math.max(i.y+2.8,this.world.ground(a,l)+1.4);e.position.set(a,c,l),e.lookAt(i.x,i.y+.9,i.z)}this.engine.updateShadow(pn.set(i.x,0,i.z))}updateDeployCamera(){const t=this.engine.camera;this.setFov(56),this.setFog(620,1300),this.mapId==="ridge"?(t.position.set(0,402,150),t.lookAt(0,0,6)):(t.position.set(0,338,98),t.lookAt(0,0,-4)),this.engine.updateShadow(va)}getLookDir(t){const e=this.playerState,n=Math.cos(e.pitch);return t.set(-Math.sin(e.yaw)*n,Math.sin(e.pitch),-Math.cos(e.yaw)*n)}applySpread(t,e){if(e<=0)return t;const n=xa.set(0,1,0).cross(t);n.lengthSq()<1e-6&&n.set(1,0,0),n.normalize();const i=new A().copy(t).cross(n).normalize(),o=Math.random()*Math.PI*2,r=(Math.random()+Math.random())*.5*e;return t.addScaledVector(n,Math.cos(o)*r).addScaledVector(i,Math.sin(o)*r).normalize()}handlePlayerInput(t,e){const n=this.engine.input,i=this.playerState,o=this.player;if(!o.alive||!this.engine.aimReady)return;if(i.cooldown.rifle=Math.max(0,i.cooldown.rifle-e),i.cooldown.pistol=Math.max(0,i.cooldown.pistol-e),i.grenadeCooldown=Math.max(0,i.grenadeCooldown-e),i.spotCooldown=Math.max(0,i.spotCooldown-e),i.recoilKick=Math.max(0,i.recoilKick-t*9),i.recoilDebtPitch>8e-5){const P=Math.min(i.recoilDebtPitch,i.recoilDebtPitch*(1-Math.exp(-t*7.5))+18e-5);i.pitch=te(i.pitch-P,-1.45,1.42),i.recoilDebtPitch-=P}else i.recoilDebtPitch=0;if(Math.abs(i.recoilDebtYaw)>8e-5){const P=i.recoilDebtYaw*(1-Math.exp(-t*6.5));i.yaw+=P,i.recoilDebtYaw-=P}else i.recoilDebtYaw=0;i.switchT>0&&(i.switchT=Math.max(0,i.switchT-e)),i.reloading&&(i.reloadT-=e,i.reloadT<=0&&(i.reloading=!1,i.ammo[i.reloadWeapon]=en[i.reloadWeapon].magSize)),o.spawnProtect=Math.max(0,o.spawnProtect-e),o.health<100&&this.time-o.lastDamageTime>Mh&&(o.health=Math.min(100,o.health+K_*e));const r=n.dx,a=n.dy;i.lookDX=r,i.lookDY=a;const l=.0021*(i.ads?.58:1);i.yaw-=r*l,i.pitch=te(i.pitch-a*l,-1.45,1.42),n.pressed("KeyV")&&(i.view=i.view==="fps"?"tps":"fps",this.sfx.click(),this.hud.showToast(i.view==="fps"?"第一人称 FPS":"第三人称 TPS · 右肩视角",1.2)),n.pressed("Digit1")&&this.switchWeapon("rifle"),n.pressed("Digit2")&&this.switchWeapon("pistol"),n.pressed("KeyR")&&this.startReload(),n.pressed("KeyC")&&!i.chuting&&(i.crouch=!i.crouch,this.sfx.click());const c=(n.isDown("KeyW")?1:0)-(n.isDown("KeyS")?1:0),h=(n.isDown("KeyD")?1:0)-(n.isDown("KeyA")?1:0),d=-Math.sin(i.yaw),u=-Math.cos(i.yaw),f=Math.cos(i.yaw),p=-Math.sin(i.yaw),_=d*c+f*h,g=u*c+p*h,m=n.isDown("ShiftLeft")||n.isDown("ShiftRight");if(i.chuting){o.vel.x=Wn(o.vel.x,_*6,22*e),o.vel.z=Wn(o.vel.z,g*6,22*e),o.pos.x+=o.vel.x*e,o.pos.z+=o.vel.z*e,this.world.resolveCircle(o.pos,o.vel,yh);const b=U.clampToPoly(o.pos.x,o.pos.z,1.2);b.moved&&(o.pos.x=b.x,o.pos.z=b.z),o.pos.y-=5.4*e;const M=this.world.support(o.pos.x,o.pos.z,o.pos.y);o.pos.y<=M&&(o.pos.y=M,o.vel.set(0,0,0),i.chuting=!1,o.isChuting=!1,o.grounded=!0,o.spawnProtect=1.5,this.sfx.land(),o.rig&&(o.rig.chute.visible=!1),this.effects.spawnBurst(pn.set(o.pos.x,M+.15,o.pos.z),15127456,9,3.4,.15,.5,10)),i.sprinting=!1,i.ads=!1,i.adsAmt=Wn(i.adsAmt,0,e*8)}else{const P=m&&c>0&&!i.ads&&!i.reloading&&i.switchT<=0;P&&i.crouch&&(i.crouch=!1);const b=P;i.sprinting=b;let M=i.ads?q_:b?Y_:X_;i.crouch&&(M*=i.ads?.72:.52);const D=n.pressed("Space");D&&i.crouch&&(i.crouch=!1);const G=au(o.pos,o.vel,_,g,M,D,e,yh,this.world,o.grounded);o.grounded=G.grounded,o.inWater=G.inWater;const R=n.adsDown&&!b&&!i.reloading&&i.switchT<=0;i.ads=R,i.adsAmt=Wn(i.adsAmt,i.ads?1:0,e*(i.ads?5:7))}i.crouchAmt=Wn(i.crouchAmt,i.crouch&&!i.chuting?1:0,e*8),o.crouched=i.crouch&&!i.chuting,o.yaw=i.yaw+Math.PI;const x=en[i.weapon],y=x.auto?n.fireDown:n.firePressed;!i.chuting&&y&&!i.reloading&&i.switchT<=0&&i.cooldown[i.weapon]<=0&&(i.ammo[i.weapon]>0?this.playerFire(x):this.startReload()),i.grenades<ma?(i.nadeRegen+=e,i.nadeRegen>=y1&&(i.nadeRegen=0,i.grenades++,this.hud.showToast("手雷补给 +1",1.2))):i.nadeRegen=0;const v=!i.chuting&&i.grenades>0&&i.grenadeCooldown<=0&&!i.reloading&&i.switchT<=0;if(n.pressed("KeyG")&&v&&!i.nadeHold&&(i.nadeHold=!0,i.nadeHoldT=0,i.ads=!1),i.nadeHold)if(!v)i.nadeHold=!1,this.setNadePreview(!1);else{i.nadeHoldT+=e;const P=this.getLookDir(_a);this.updateNadePreview(P,i.nadeHoldT),(!n.isDown("KeyG")||i.nadeHoldT>=2.4)&&(this.throwPlayerGrenade(P,i.nadeHoldT),i.nadeHold=!1,this.setNadePreview(!1))}n.pressed("KeyQ")&&!i.chuting&&i.spotCooldown<=0&&this.doSpot(),i.shake=Math.max(0,i.shake-t*(1.2+i.shake*2.4)),i.startle=Math.max(0,i.startle-t*2.4);const L=Math.hypot(o.vel.x,o.vel.z);i.bobAmt=Wn(i.bobAmt,i.chuting?0:nn(L/5.2),e*8),i.bobPhase+=e*(3+L*1.45)*(o.grounded?1:.25);const E=i.adsAmt,T=(Yt(x.spreadHip,x.spreadAds,E)+L*Yt(.006,.0025,E)+(o.grounded?0:Yt(.035,.02,E))+(i.sprinting?.012:0))*(i.crouch?.62:1);i.gap=3+T*330,o.aimPitch=te(i.pitch*.6,-.5,.5)}nadeParams(t){const e=nn(t/1.3);return{speed:Yt(12.6,18,e),lift:Yt(5.6,6.8,e)}}nadeOrigin(t){const e=this.playerState,n=this.player;return new A(n.pos.x,n.pos.y+Ys-.52*e.crouchAmt-.08,n.pos.z).addScaledVector(t,.5)}simulateNade(t,e,n,i){const{speed:o,lift:r}=this.nadeParams(n),a=t.clone(),l=new A(e.x*o,e.y*o+r,e.z*o),c=.055;let h=!1;for(let d=0;d<128;d++){l.y-=20*c;const u=a.x+l.x*c,f=a.y+l.y*c,p=a.z+l.z*c,_=ga.set(u-a.x,f-a.y,p-a.z),g=_.length();let m=-1;if(!U.inBounds(u,p,.4)){const y=U.clampToPoly(u,p,.8),v=U.groundHeight(y.x,y.z);return{land:new A(y.x,v,y.z),blocked:h}}const x=U.groundHeight(u,p);if(f<=x+.18)return i&&i.push(new A(u,x+.18,p)),{land:new A(u,x,p),blocked:h};if(g>1e-4){_.multiplyScalar(1/g);const y=this.world.raycast(a,_,g);if(y){m=y.t,h=!0;const v=a.x+_.x*m,L=a.y+_.y*m,E=a.z+_.z*m;return{land:new A(v,Math.max(U.groundHeight(v,E),L-.1),E),blocked:h}}}a.set(u,f,p),i&&d%3===0&&i.push(a.clone())}return{land:new A(a.x,U.groundHeight(a.x,a.z),a.z),blocked:h}}updateNadePreview(t,e){const n=this.nadeOrigin(t),i=[],o=this.simulateNade(n,t,e,i);this.nadePreviewOn=!0,this.nadeLandPos.copy(o.land),this.nadeLandValid=!0;for(let c=0;c<this.nadeDots.length;c++){const h=this.nadeDots[c],d=i[c];d?(h.visible=!0,h.position.copy(d)):h.visible=!1}let r=!1;const a=this.player;Math.hypot(a.pos.x-o.land.x,a.pos.z-o.land.z)<4.2&&(r=!0);for(const c of this.units){if(!c.alive||c===a)continue;const h=Math.hypot(c.pos.x-o.land.x,c.pos.z-o.land.z);h<4.4+(c.team===lt?1.4:0)&&(c.team===lt||h<4.2)&&(r=!0)}this.nadeRing.material.color.setHex(r?16731469:6094730),this.nadeRing.visible=!0,this.nadeRing.position.set(o.land.x,o.land.y+.12,o.land.z);const l=1+Math.sin(this.time*9)*.06;this.nadeRing.scale.setScalar(l)}setNadePreview(t){t||(this.nadePreviewOn=!1);for(const e of this.nadeDots)e.visible=!1;this.nadeRing.visible=!1,this.nadeLandValid=!1;for(const e of this.nadeWarnRings)e.visible=!1;this.nadeTickT=0}throwPlayerGrenade(t,e){const n=this.playerState,i=this.player;if(n.grenades<=0||n.grenadeCooldown>0)return;const o=this.nadeOrigin(t),{speed:r,lift:a}=this.nadeParams(e);this.grenades.lob(o,t.x*r,t.y*r+a,t.z*r,lt,!0,i.id)&&(n.grenades--,n.grenadeCooldown=.9,i.recoil=.7,this.sfx.throwWhoosh())}grenadeMarkers(){const t=[];for(const e of this.grenades.pool)e.active&&t.push({x:e.pos.x,z:e.pos.z,team:e.team,fuse:e.fuse,ownerIsPlayer:e.ownerIsPlayer});return t}aiThrowGrenade(t,e,n){if(t.team===It&&Math.random()<0)return!1;const i=e-t.pos.x,o=n-t.pos.z,r=Math.hypot(i,o);if(r<4||r>30)return!1;const a=t.pos.x+i/r*.45,l=t.pos.z+o/r*.45,c=t.pos.y+1.55,h=1.65,d=U.groundHeight(e,n)+.25;let u=te(r/13.5,.55,1.28);for(let f=0;f<3;f++){const p=i/u,_=o/u,g=(d-c+.5*20*u*u)/u;if(g>16){u=Math.min(1.3,u+.15);continue}return this.grenades.lob(pn.set(a,c,l),p,g,_,t.team,!1,t.id,h)?(t.ai.grenades=Math.max(0,(t.ai.grenades??0)-1),t.ai.grenadeCooldown=Ft(14,22),t.ai.nadeThrowT=.55,t.recoil=.7,this.engine.camera.position.distanceTo(t.pos)<30&&this.sfx.throwWhoosh(),!0):!1}return!1}switchWeapon(t){const e=this.playerState;e.weapon===t||e.switchT>0||e.chuting||(e.weapon=t,e.reloading=!1,e.switchT=.38,e.ads=!1,e.adsAmt=Math.min(e.adsAmt,.3),this.player.rig&&fs(this.player.rig,t),this.sfx.click())}startReload(){const t=this.playerState,e=en[t.weapon];t.reloading||t.chuting||t.switchT>0||t.ammo[t.weapon]>=e.magSize||(t.reloading=!0,t.reloadWeapon=t.weapon,t.reloadTotal=e.reloadTime,t.reloadT=e.reloadTime,t.ads=!1,this.sfx.reload(e.reloadTime))}playerFire(t){const e=this.playerState,n=this.player;e.ammo[t.id]--,e.cooldown[t.id]=t.fireInterval,n.lastShotTime=this.time,n.recoil=1,n.flashTimer=.05,e.startle=Math.max(e.startle,.12),e.recoilKick=1,e.shake=Math.min(1,e.shake+(t.id==="pistol"?.14:.07)),this.sfx.shoot(t.sfx);const i=pn.set(n.pos.x,n.pos.y+Ys-.52*e.crouchAmt,n.pos.z),o=i.clone(),r=this.getLookDir(new A),a=Math.hypot(n.vel.x,n.vel.z),l=e.adsAmt,c=(Yt(t.spreadHip,t.spreadAds,l)+a*Yt(.006,.0025,l)+(n.grounded?0:Yt(.035,.02,l))+(e.sprinting?.012:0))*(e.crouch?.62:1);let h;e.view==="tps"?(this.computeAimPointTPS(this.aimPoint),this.aimPointValid=!0,h=new A().subVectors(this.aimPoint,o),h.lengthSq()<1e-4&&h.copy(r),h.normalize()):(h=r.clone(),this.aimPointValid=!1);const d=this.applySpread(h,c),u=new A,f=Math.cos(e.yaw),p=-Math.sin(e.yaw);e.view==="tps"&&n.rig?(n.rig.root.updateMatrixWorld(!0),n.rig.muzzle.getWorldPosition(u)):u.set(i.x+f*.22+d.x*.75,i.y-.16+d.y*.75,i.z+p*.22+d.z*.75),this.fireHitscan(n,o,d,t.damage,t.headMult,t.range,t.tracerColor,t.tracerSpeed,!0,u,{start:t.falloffStart,end:t.falloffEnd,min:t.falloffMin});const _=Yt(1.2,.45,l)*(e.crouch?.85:1),g=t.recoil*_*Ft(.75,1.2),m=Ft(-1,1)*t.recoil*.35*_;e.pitch=te(e.pitch+g,-1.45,1.42),e.yaw+=m,e.recoilDebtPitch=Math.min(.14,e.recoilDebtPitch+g*Eh),e.recoilDebtYaw=te(e.recoilDebtYaw+m*Eh*.7,-.1,.1);for(const x of this.units){if(!x.ai||!x.alive||x.team===n.team)continue;Math.hypot(x.pos.x-n.pos.x,x.pos.z-n.pos.z)<26&&Math.random()<.55&&Kh(x,n.id,.5,1.8)}}computeAimPointTPS(t,e=10){const n=this.playerState,i=this.player,o=this.getLookDir(xa),r=this.engine.camera.position,a=en[n.weapon].range+e,l=this.world.raycast(r,o,a),c=l?l.t:a,h=this.raycastSoldiers(r,o,c,i.team),d=h?h.t:c;t.copy(r).addScaledVector(o,d)}doSpot(){const t=this.playerState,e=this.player;t.spotCooldown=Q_;const n=this.getLookDir(new A);let i,o;t.view==="tps"?(i=this.engine.camera.position.clone(),o=bh+10):(i=new A(e.pos.x,e.pos.y+Ys-.52*t.crouchAmt,e.pos.z),o=bh);const r=this.world.raycast(i,n,o),a=r?r.t:o,l=this.raycastSoldiers(i,n,a,e.team);if(!l){this.sfx.click(),this.hud.showToast("准星没瞄到敌方士兵（Q 标点）",1.1);return}const c=l.unit;c.spotT=j_,this.sfx.spot(),this.addScore(ix,`标记敌人 ${c.name}`,"spot"),this.hud.showToast(`已标记 ${c.name} · 6 秒全军可见`,1.7),this.hud.feed(`<span class="blue">你</span> 标记了 <span class="red">${c.name}</span>`)}addScore(t,e,n){this.score+=t,this.hud.scorePop(`+${t}`,e,n)}raycastSoldiers(t,e,n,i){let o=null,r=n;for(const a of this.units){if(!a.alive||a.team===i)continue;const l=a.pos.y+(a.crouched?1.12:1.66),c=w1(t,e,a.pos.x,l,a.pos.z,.33);c!==null&&c<r&&(r=c,o={unit:a,t:c,head:!0});const h=a.pos.y+(a.crouched?1.05:1.58),d=E1(t,e,a.pos.x,a.pos.z,.4,a.pos.y+.25,h);d!==null&&d<r&&(r=d,o={unit:a,t:d,head:!1})}return o}fireHitscan(t,e,n,i,o,r,a,l,c,h,d){const u=this.world.raycast(e,n,r),f=u?u.t:r,p=this.raycastSoldiers(e,n,f,t.team);let _;if(p){_=new A().copy(e).addScaledVector(n,p.t);let m=i*(p.head?o:1);if(d){const x=nn((p.t-d.start)/(d.end-d.start));m*=Yt(1,d.min,x)}this.effects.spawnBurst(_,p.head?16765503:16777215,3,4.2,.075,.32,10),c&&(this.hud.hitMarker(p.head),this.sfx.hit(p.head)),this.damageUnit(p.unit,m,t,{headshot:p.head,dir:n,impulse:6.4})}else u?(_=new A().copy(e).addScaledVector(n,u.t),Math.random()<.7&&this.effects.spawnBurst(_,14209213,2,2.6,.07,.28,9)):_=new A().copy(e).addScaledVector(n,r);const g=h??e;this.effects.spawnTracer(g,_,a,l,c?.085:.07)}panOf(t){const e=this.engine.camera,n=e.matrixWorld.elements,i=t.x-e.position.x,o=t.z-e.position.z,r=Math.hypot(i,o)||1;return te((i*n[0]+o*n[8])/r,-.9,.9)}aiShoot(t,e,n){const i=t.team===lt?16769658:kx,o=new A().copy(e).addScaledVector(n,.55);t.rig&&(t.rig.root.updateMatrixWorld(!0),t.rig.muzzle.getWorldPosition(o)),this.fireHitscan(t,e,n,12,1.8,78,i,290,!1,o);const a=this.engine.camera.position.distanceTo(e);a<78&&Math.random()<.8&&this.sfx.shoot("ai",a,this.panOf(e)*.85)}damageUnit(t,e,n,i){if(!(!t.alive||this.state==="result"||this.state==="menu")&&!(t.spawnProtect>0)&&!(t.isPlayer&&this.godMode)){if(t.health-=e,t.lastDamageTime=this.time,t.startle=1,t.ai&&n&&n!==t&&n.alive&&n.team!==t.team&&this.state==="playing"&&(Kh(t,n.id),t.ai.hurtBy=n.id,t.ai.hurtByT=12),t.isPlayer){this.playerState.shake=Math.min(1.3,this.playerState.shake+.28),this.hud.damageFlash(),this.sfx.hurt();let o=0,r=0;if(n&&n!==t?(o=n.pos.x-t.pos.x,r=n.pos.z-t.pos.z):i.dir&&(o=-i.dir.x,r=-i.dir.z),Math.abs(o)+Math.abs(r)>1e-4){const a=this.playerState.yaw,l=-Math.sin(a),c=-Math.cos(a),h=Math.cos(a),d=-Math.sin(a),u=Math.atan2(o*h+r*d,o*l+r*c);this.dmgArcAngle=u,this.dmgArcT=1.05,this.hud.damageDir(u)}}t.health<=0&&this.killUnit(t,n,i)}}killUnit(t,e,n){if(!t.alive)return;t.alive=!1,t.health=0,t.deaths++,t.isChuting=!1,t.crouched=!1,t.spotT=0,t.bubbleT=0,e&&e!==t&&e.kills++,this.tickets[t.team]=Math.max(0,this.tickets[t.team]-k_);const i=e&&e.team===It?"red":"blue",o=t.team===lt?"blue":"red";if(e&&e.isPlayer&&!t.isPlayer?(this.hud.killPopup(n.headshot?`爆头击倒 ${t.name}！`:`击倒 ${t.name}`,n.headshot),this.hud.feed(`<span class="blue">你</span> ${n.headshot?"爆头击倒":"击倒"} <span class="red">${t.name}</span>`),this.sfx.helmetDing(0,0,n.headshot),this.addScore(tx,"击倒敌人","kill"),n.headshot&&this.addScore(ex,"爆头奖励","head")):t.isPlayer?(this.lastKiller=e?e===t?"自己的手雷":e.name:"战场流弹",this.killerId=e&&e!==t?e.id:-1,this.hud.feed(`<span class="${i}">${this.lastKiller}</span> 击倒 <span class="blue">你</span>`)):e&&Math.random()<.4&&this.hud.feed(`<span class="${i}">${e.name}</span> 击倒 <span class="${o}">${t.name}</span>`),t.rig){const r=t.rig;t.rig=null,r.root.scale.set(1,1,1);const a=n.cause==="explode",l=n.launch??(a?wh:n.headshot?sx:1),c=n.dir?pn.copy(n.dir).setY(0):pn.set(0,0,0);c.lengthSq()>1e-6?c.normalize():c.set(Math.sin(t.yaw),0,Math.cos(t.yaw)).multiplyScalar(-1);const h=(n.impulse??6.4)*l,d=Math.min(16,h*.68),u=Math.min(23,h*.6+2.8),f=new A(c.x*d,u,c.z*d),p=1+(l-1)*.75,_=new A(Ft(-5.5,5.5)*p,Ft(-3.5,3.5)*p,Ft(-5.5,5.5)*p),g=e1(this.engine.scene,r,t.pos,t.yaw,f,_,t.id);for(this.lastLaunch={mode:a?"explode":n.headshot?"head":"gun",launch:l,vy:Math.round(u*10)/10,name:t.name},this.corpses.push(g);this.corpses.length>W_;){const m=this.corpses.shift();pa(m),this.releaseRig(m.rig),this.deathCorpse===m&&(this.deathCorpse=null)}t.isPlayer&&(this.deathCorpse=g)}t.isPlayer?(this.deathTimer=0,this.deathOrbit=Math.random()*Math.PI*2,this.deathCorpse=this.corpses.find(r=>r.ownerId===t.id)??null,this.state="dead",this.timeScale=V_,this.playerState.chuting=!1,this.playerState.sprinting=!1,this.playerState.crouch=!1,this.playerState.crouchAmt=0,this.tpsSelfHidden=!1,this.engine.input.reset(),this.engine.exitLock(),this.hud.syncPhase()):t.respawnTimer=G_,this.checkEnd()}explode(t,e,n,i=-1){this.effects.spawnExplosion(t,8.5);const a=this.engine.camera.position.distanceTo(t);this.sfx.explosion(a,this.panOf(t)),this.state==="playing"&&(this.playerState.shake=Math.min(1.5,this.playerState.shake+nn(1-a/28)*1.15));const l=n?this.player:i>=0?this.units[i]??null:null;for(const c of this.units){if(!c.alive||c.team===e&&!c.isPlayer||c.team===e&&c.isPlayer&&!n)continue;const h=c.pos.x-t.x,d=c.pos.z-t.z,u=c.pos.y+1-t.y,f=Math.hypot(h,u,d);if(f>8.5)continue;let p=150*Math.pow(nn(1-f/8.5),.9);const _=_a.set(c.pos.x,c.pos.y+(c.crouched?.75:1.1),c.pos.z),g=xa.subVectors(_,t),m=g.length();if(m>.4){g.multiplyScalar(1/m);const v=this.world.raycast(t,g,m);v&&v.t<m-.5&&(p*=v.cover==="high"?.45:v.cover==="low"?.72:.3)}if(p<4)continue;const x=new A(h,0,d);x.lengthSq()<1e-4&&x.set(0,0,1),x.normalize();const y=nn(1-f/8.5);this.damageUnit(c,p,l,{headshot:!1,dir:x,impulse:7.5+10*y,launch:wh,cause:"explode"})}if(this.chainDepth<6){for(const c of this.world.explosives)if(!(!c.alive||Math.hypot(c.x-t.x,c.z-t.z)>8.5+.8)){c.alive=!1,c.mesh.visible=!1,this.chainDepth++,this.effects.spawnBurst(pn.set(c.x,c.y+1,c.z),16757575,10,7,.16,.4,12),this.explode(new A(c.x,c.y+.5,c.z),e,n,i),this.chainDepth--;break}}}updateSim(t,e){if(!(t<=0)){this.time+=t,this.matchTime+=t,this.aiCtx.time=this.time,u1(this.aiCtx,t);for(const n of this.units)n.isPlayer||(n.alive?(x1(n,this.aiCtx,t),n.spawnProtect=Math.max(0,n.spawnProtect-t),n.health<100&&this.time-n.lastDamageTime>Mh&&(n.health=Math.min(100,n.health+J_*t))):(n.respawnTimer-=t,n.respawnTimer<=0&&this.state!=="result"&&this.spawnAIUnit(n)));this.dmgArcT=Math.max(0,this.dmgArcT-t),this.grenades.update(t,this.world,(n,i,o,r)=>this.explode(n,i,o,r),n=>{this.engine.camera.position.distanceTo(n)<26&&this.sfx.bounce()}),this.updateGrenadeWarnings(t),this.effects.update(t),this.updateCorpses(t),this.updateConquest(t);for(const n of this.units)n.alive&&n.rig&&this.syncRigAlive(n,t,e);this.updateUnitOverlays(t)}}updateGrenadeWarnings(t){let e=0,n=1/0;const i=this.player.pos.x,o=this.player.pos.z;let r=!1;for(const a of this.grenades.pool){if(!a.active||a.team!==It)continue;const l=Math.hypot(a.pos.x-i,a.pos.z-o);if(l<n&&(n=l,r=a.fuse<.65),e<this.nadeWarnRings.length){const c=this.nadeWarnRings[e++],h=1-nn(a.fuse/a.fuseMax);c.visible=!0,c.position.set(a.pos.x,U.groundHeight(a.pos.x,a.pos.z)+.12,a.pos.z);const d=.92+Math.sin(this.time*(10+h*16))*.08;c.scale.setScalar(4.4*d),c.material.opacity=.35+h*.5}}for(;e<this.nadeWarnRings.length;e++)this.nadeWarnRings[e].visible=!1;n<14&&this.state==="playing"&&this.player.alive?(this.nadeTickT-=t,this.nadeTickT<=0&&(this.sfx.fuseTick(r),this.nadeTickT=n<6?.11:n<9?.2:.32)):this.nadeTickT=0}updateUnitOverlays(t){let e=0,n=0;for(const i of this.units){i.spotT>0&&(i.spotT=Math.max(0,i.spotT-t));const o=this.prevBubble[i.id]??0;if(i.bubbleT>o+.4&&this.bubbleTotal++,this.prevBubble[i.id]=i.bubbleT,i.bubbleT>0&&(i.bubbleT=Math.max(0,i.bubbleT-t)),i.alive&&!i.isPlayer&&i.bubbleT>0&&i.bubbleText&&e<this.bubblePool.length){const r=this.bubblePool[e++],a=this.bubbleMat(i.bubbleText);r.material=a.mat,r.visible=!0,r.scale.set(a.w,a.h,1),r.position.set(i.pos.x,i.pos.y+2.6+Math.sin(this.time*5+i.id)*.06,i.pos.z)}if(i.alive&&i.spotT>0&&n<this.spotPool.length){const r=this.spotPool[n++];r.visible=!0;const a=Math.abs(Math.sin(this.time*5+i.id))*.12;r.position.set(i.pos.x,i.pos.y+2.98+a,i.pos.z),r.rotation.y=this.time*2.6,r.scale.setScalar(.92+.14*Math.sin(this.time*9))}}for(;e<this.bubblePool.length;e++)this.bubblePool[e].visible=!1;for(;n<this.spotPool.length;n++)this.spotPool[n].visible=!1}updateCorpses(t){for(let e=this.corpses.length-1;e>=0;e--){const n=this.corpses[e];n1(n,t,this.world,(o,r)=>{const a=this.engine.camera.position.distanceTo(o);this.sfx.helmetDing(a,this.panOf(o),r)})&&(pa(n),this.releaseRig(n.rig),this.corpses.splice(e,1),this.deathCorpse===n&&(this.deathCorpse=null))}}spawnAIUnit(t){const e=t.team,n=U.initialControl.findIndex(u=>e===lt?u>.5:u<-.5),i=n>=0?n:e===lt?0:U.points.length-1,o=[];for(let u=0;u<U.points.length;u++)this.pointOwner[u]===e&&!this.contested[u]&&o.push(u);const r=U.teamHome[e],a=t.lastDamageTime>0&&this.time-t.lastDamageTime<3,l=(u,f)=>{if(this.mapId!=="ridge")return!0;for(const p of this.units)if(!(!p.alive||p.team===e)&&Math.hypot(p.pos.x-u,p.pos.z-f)<26)return!1;return!0},c=()=>{const u=r.x<0?8:-8;return this.findSpawn(r.x+u,r.z,3.2,U.terrainHeight(r.x+u,r.z),1.2)};let h=null;if(this.mapId==="ridge"){if(!a){const f=o.filter(p=>p!==i||Math.random()<.45).sort(()=>Math.random()-.5);for(const p of f){const _=U.points[p];if(l(_.x,_.z)){const g=this.findSpawn(_.x,_.z,4.6,U.terrainHeight(_.x,_.z),1.6);if(l(g.x,g.z)){h=g;break}}}}h||(h=c())}else if(o.length===0||!o.includes(i)&&o.length>0&&Math.random()<.35)h=this.findSpawn(r.x+(e===lt?8:-8),r.z,3.2,.5,1.2);else if(o.includes(i)&&Math.random()<.45){const u=U.points[i];h=this.findSpawn(u.x,u.z,4.6,u.y,1.6)}else{const u=o[Math.floor(Math.random()*o.length)],f=U.points[u];h=this.findSpawn(f.x,f.z,4.6,f.y,1.6)}t.pos.copy(h),t.vel.set(0,0,0),t.alive=!0,t.health=100,t.spawnProtect=1,t.respawnTimer=0,t.grounded=!0,t.inWater=!1,t.moveAmt=0,t.walkPhase=0,t.recoil=0,t.startle=0,t.flashTimer=0,t.isChuting=!1,t.crouched=!1,t.bubbleText="",t.bubbleT=0,t.spotT=0,t.lastDamageTime=-99,t.yaw=e===lt?Math.PI/2:-Math.PI/2;const d=this.acquireRig(e);fs(d,"rifle"),d.chute.visible=!1,d.root.position.copy(t.pos),d.root.rotation.y=t.yaw,d.root.scale.set(1,1,1),d.root.visible=!0,t.rig=d,Jh(t,this.aiCtx)}updateConquest(t){for(let e=0;e<U.points.length;e++){const n=U.points[e];let i=0,o=0,r=!1;const a=We*We;for(const p of this.units){if(!p.alive)continue;const _=p.pos.x-n.x,g=p.pos.z-n.z;_*_+g*g>a||Math.abs(p.pos.y-n.y)>2.2||(p.team===lt?(i++,p.isPlayer&&(r=!0)):o++)}const l=i>0&&o>0;let c=null;l||(i>0?c=lt:o>0&&(c=It));const h=p=>.11+.045*Math.min(4,p),d=this.control[e],u=this.pointOwner[e];let f=d;c===lt&&d<1?f=Math.min(1,d+h(i)*t):c===It&&d>-1?f=Math.max(-1,d-h(o)*t):c===null&&!l&&(f=Wn(d,u===lt?1:u===It?-1:0,.055*t)),this.control[e]=f,f>=.999&&u!==lt?(this.pointOwner[e]=lt,this.onPointCaptured(e,lt,r)):f<=-.999&&u!==It&&(this.pointOwner[e]=It,this.onPointCaptured(e,It,r)),this.contested[e]=l,this.capTeam[e]=c,r&&c===lt&&f>d+1e-6&&f<.995&&this.sfx.captureTick(!0)}if(this.bleedTimer+=t,this.bleedTimer>=xh){this.bleedTimer-=xh;let e=0,n=0;for(let i=0;i<U.points.length;i++)this.pointOwner[i]===lt?e++:this.pointOwner[i]===It&&n++;e>n?this.tickets[It]=Math.max(0,this.tickets[It]-(e-n)):n>e&&(this.tickets[lt]=Math.max(0,this.tickets[lt]-(n-e))),this.checkEnd()}}onPointCaptured(t,e,n){const i=U.points[t];n&&this.player.captures++,e===lt?(this.sfx.capture(),this.hud.showToast(`蓝队占领了 ${i.id} ${i.desc}！`,2.6),n&&(this.hud.feed(`<span class="blue">你</span> 协助占领了据点 <b>${i.id}</b>`),this.addScore(nx,"占领据点","capture"))):(this.sfx.captureEnemy(),this.hud.showToast(`红队占领了 ${i.id} ${i.desc}`,2.6))}syncRigAlive(t,e,n){const i=t.rig;if(!i)return;i.root.position.copy(t.pos),i.root.rotation.set(0,t.yaw,0),t.crouched?i.root.scale.set(1.05,.64,1.05):i.root.scale.set(1,1,1);const o=Math.hypot(t.vel.x,t.vel.z);t.moveAmt+=(te(o/5.2,0,1.3)-t.moveAmt)*Math.min(1,e*9),t.walkPhase+=e*(2.6+o*1.55),t.recoil=Math.max(0,t.recoil-e*8.5),t.startle=Math.max(0,t.startle-e*2.2),t.flashTimer=Math.max(0,t.flashTimer-e),t.animTime+=e,t.isChuting?(i.chute.visible=!0,i.wobble.rotation.z=Math.sin(n*3.2+t.id)*.28,i.wobble.rotation.x=.06,i.wobble.position.y=0,i.legL.rotation.x=Math.sin(n*4.5+t.id)*.45,i.legR.rotation.x=-Math.sin(n*4.5+t.id)*.45,i.armL.rotation.x=-2.5,i.armL.rotation.z=.35,i.armR.rotation.x=-2.5,i.armR.rotation.z=-.35,i.head.rotation.x=-.2,i.head.rotation.z=Math.sin(n*2.6)*.15,i.helmet.rotation.z=Math.sin(n*5)*.12):(i.chute.visible=!1,t1(i,{phase:t.walkPhase,moveAmt:t.moveAmt,time:t.animTime,recoil:t.recoil,startle:t.startle,aimPitch:t.aimPitch})),t.flashTimer>0?(i.flash.visible=!0,i.flash.rotation.z=Math.random()*6.28):i.flash.visible=!1;const r=t.isPlayer&&!t.isChuting&&this.state==="playing"&&(this.playerState.view==="fps"||this.tpsSelfHidden);i.root.visible=!r,t.isPlayer&&(i.chute.visible=t.isChuting)}updateWorldVisuals(t){for(let e=0;e<U.points.length;e++)this.world.setPointVisual(e,this.control[e],this.capTeam[e],this.contested[e],t)}enterDeploy(){if(this.state!=="dead")return;this.state="deploy",this.timeScale=1,this.playerState.chuting=!1,this.player.isChuting=!1;let t=-1,e=1/0;for(let n=0;n<U.points.length;n++){if(!this.canDeployAt(n))continue;const i=Math.hypot(U.points[n].x-this.player.pos.x,U.points[n].z-this.player.pos.z);i<e&&(e=i,t=n)}this.deploySelection=t,this.hud.syncPhase(),this.sfx.ui()}checkEnd(){if(this.state==="result")return;const t=this.tickets[lt],e=this.tickets[It];if(t>0&&e>0)return;const n=r=>{let a=0;for(let l=0;l<U.points.length;l++)this.pointOwner[l]===r&&a++;return a};let i;t<=0&&e<=0?i=n(lt)>=n(It)?lt:It:i=t<=0?It:lt;const o=i===lt?It:lt;this.state="result",this.paused=!1,this.timeScale=1,this.playerState.chuting=!1,this.player.isChuting=!1,this.engine.input.reset(),this.engine.exitLock(),this.vmRoot.visible=!1,this.sfx.sting(i===lt),this.hud.showResult({win:i===lt,reason:`${or[o]}兵力票归零`,duration:this.matchTime})}debugSnapshot(){const t=this.player,e=this.playerState;e.view==="tps"&&t.alive&&this.state==="playing"&&!this.paused?(this.computeAimPointTPS(this.aimPoint),this.aimPointValid=!0):e.view==="fps"&&(this.aimPointValid=!1);let n=0,i=0,o=0,r=0;for(const a of this.units)a.team===lt?n+=a.deaths:i+=a.deaths,a.ai&&a.alive&&(a.ai.mode==="advance"?o++:r++);return{state:this.state,mapId:this.mapId,mapName:U.name,teamSize:this.teamSize,paused:this.paused,timeScale:Math.round(this.timeScale*100)/100,muted:this.sfx.muted,godMode:this.godMode,blueDeaths:n,redDeaths:i,aiModes:{advancing:o,capturing:r},tickets:[this.tickets[0],this.tickets[1]],control:this.control.map(a=>Math.round(a*1e3)/1e3),pointOwner:this.pointOwner.slice(),contested:this.contested.slice(),matchTime:Math.round(this.matchTime*100)/100,aliveBlue:this.units.filter(a=>a.team===lt&&a.alive).length,aliveRed:this.units.filter(a=>a.team===It&&a.alive).length,totalUnits:this.units.length,corpses:this.corpses.length,rigsInUse:this.units.filter(a=>a.rig).length,freeRigs:[this.freeRigs[0].length,this.freeRigs[1].length],effectsActive:this.effects.activeCount(),grenadesActive:this.grenades.activeCount(),player:{alive:t.alive,health:Math.round(t.health),pos:[Math.round(t.pos.x*100)/100,Math.round(t.pos.y*100)/100,Math.round(t.pos.z*100)/100],yaw:Math.round(t.yaw*100)/100,view:e.view,chuting:e.chuting,weapon:e.weapon,ammo:e.ammo[e.weapon],grenades:e.grenades,kills:t.kills,deaths:t.deaths,captures:t.captures,reloading:e.reloading,grounded:t.grounded,inWater:t.inWater,floor:Math.round(U.groundHeight(t.pos.x,t.pos.z)*100)/100,crouch:e.crouch,crouchAmt:Math.round(e.crouchAmt*100)/100,crouched:t.crouched,eyeY:Math.round((t.pos.y+Ys-.52*e.crouchAmt)*100)/100},deploySelection:this.deploySelection,deployLabel:this.deploySelection>=0?this.deployLabel(this.deploySelection):"",deployOptions:[...U.points.map((a,l)=>({i:l,id:a.id,label:this.deployLabel(l),allowed:this.canDeployAt(l)})),{i:U.deployHome,id:"基地",label:this.deployLabel(U.deployHome),allowed:!0},{i:U.deployVanguard,id:"前锋",label:this.deployLabel(U.deployVanguard),allowed:!0}],squads:(this.aiCtx.squads??[]).map(a=>({id:a.id,name:a.name,team:a.team,lane:a.lane,task:a.task,target:a.targetPoint,entry:a.entryNode,routeVersion:a.routeVersion,routeLen:a.route.length,alive:a.memberIds.filter(l=>this.units[l]?.alive).length,members:a.memberIds.slice(),x:Math.round(a.anchorX),z:Math.round(a.anchorZ),guardUntil:Math.round(a.guardUntil*10)/10})),squadLogs:{stuck:(this.aiCtx.stuckLog??[]).slice(-40),reinforce:(this.aiCtx.reinforceLog??[]).slice(-40),flank:(this.aiCtx.flankLog??[]).slice(-40)},camera:{pos:this.engine.camera.position.toArray().map(a=>Math.round(a*10)/10),fov:Math.round(this.engine.camera.fov*10)/10,dir:this.engine.camera.getWorldDirection(ga).toArray().map(a=>Math.round(a*100)/100)},pointerLocked:this.engine.pointerLocked,fallbackAim:this.engine.fallbackAim,score:this.score,pitch:Math.round(e.pitch*1e3)/1e3,recoilDebtPitch:Math.round(e.recoilDebtPitch*1e3)/1e3,tpsCamDist:Math.round(this.tpsCamDist*100)/100,tpsSelfHidden:this.tpsSelfHidden,aimPoint:this.aimPointValid?this.aimPoint.toArray().map(a=>Math.round(a*100)/100):null,killerId:this.killerId,lastKiller:this.lastKiller,lastLaunch:this.lastLaunch,bubbleTotal:this.bubbleTotal,bubbleActive:this.units.filter(a=>a.bubbleT>0&&a.bubbleText).length,spotted:this.units.filter(a=>a.spotT>0).map(a=>({id:a.id,name:a.name,t:Math.round(a.spotT*10)/10})),dmgArc:{angle:Math.round(this.dmgArcAngle*100)/100,t:Math.round(this.dmgArcT*100)/100},cloudsVisible:this.world.debugInfo().cloudsVisible,aiConfig:{viewDist:Bd,vertDist:Od,separation:Ks},playerRigVisible:this.player.rig?this.player.rig.root.visible:!1,aiCrouched:this.units.filter(a=>a.ai&&a.alive&&a.crouched).length,aiCrouchHides:this.aiCtx.stats.crouchHides??0,playerRigScale:this.player.rig?Math.round(this.player.rig.root.scale.y*100)/100:0,nadeHolding:e.nadeHold,nadeHoldT:Math.round(e.nadeHoldT*100)/100,nadeLand:this.nadeLandValid?this.nadeLandPos.toArray().map(a=>Math.round(a*100)/100):null,nadePreviewOn:this.nadePreviewOn,nadeRegen:Math.round(e.nadeRegen*10)/10,grenades:this.grenadeMarkers().map(a=>({x:Math.round(a.x*10)/10,z:Math.round(a.z*10)/10,team:a.team,fuse:Math.round(a.fuse*100)/100})),aiGrenades:this.units.filter(a=>a.ai&&a.alive&&a.team===It).reduce((a,l)=>a+(l.ai.grenades??0),0),aiDodging:this.units.filter(a=>a.ai&&a.alive&&a.ai.nadeDodgeT>0).length,explosivesAlive:this.world.explosives.filter(a=>a.alive).length}}debugWorldInfo(){return this.world.debugInfo()}debugRenderInfo(){const t=this.engine.renderer.info.render;return{calls:t.calls,triangles:t.triangles,geometries:this.engine.renderer.info.memory.geometries,textures:this.engine.renderer.info.memory.textures,fps:this.fpsEstimate}}debugThrowEnemyNadeAt(t,e,n=1.6){const i=this.player,o=i.pos.x+.4,r=i.pos.z,a=i.pos.y+1.5,l=t-o,c=e-r,h=Math.hypot(l,c)||1,d=te(h/11,.45,1.05),u=U.groundHeight(t,e)+.2,f=l/d,p=c/d,_=(u-a+.5*20*d*d)/d;return this.grenades.lob(new A(o,a,r),f,_,p,It,!1,-1,n)}debugForceAIGrenade(){const t=this.player;let e=null,n=1/0;for(const i of this.units){if(!i.alive||i.team!==It||!i.ai||i.spawnProtect>0)continue;const o=Math.hypot(i.pos.x-t.pos.x,i.pos.z-t.pos.z);o<n&&(n=o,e=i)}return e?this.aiThrowGrenade(e,t.pos.x,t.pos.z):!1}debugUnitInfo(t){const e=this.units[t];return e?{id:e.id,name:e.name,team:e.team,alive:e.alive,health:Math.round(e.health),x:Math.round(e.pos.x*100)/100,y:Math.round(e.pos.y*100)/100,z:Math.round(e.pos.z*100)/100,spotT:Math.round(e.spotT*10)/10,bubbleT:Math.round(e.bubbleT*10)/10,bubbleText:e.bubbleText,enemyId:e.ai?e.ai.enemyId:-1,mode:e.ai?e.ai.mode:"",crouched:e.crouched,coverLow:e.ai?e.ai.coverLow:!1,kills:e.kills,deaths:e.deaths}:null}debugRunSim(t,e=1,n=1/30){const i=this.paused;this.paused=!0,(this.state==="menu"||this.state==="result")&&(this.state="playing");const o=[],r=Math.round(t/n),a=Math.max(1,Math.round(e/n));for(let c=1;c<=r;c++)this.updateSim(n,this.time),(c%a===0||c===r)&&o.push({t:Math.round(this.time*10)/10,owners:this.pointOwner.map(h=>h===null?null:h),control:this.control.map(h=>Math.round(h*100)/100),tickets:[Math.round(this.tickets[0]),Math.round(this.tickets[1])],contested:this.contested.slice(),squads:(this.aiCtx.squads??[]).map(h=>({id:h.id,team:h.team,task:h.task,target:h.targetPoint,entry:h.entryNode,rv:h.routeVersion,x:Math.round(h.anchorX),z:Math.round(h.anchorZ)})),units:this.units.filter(h=>!h.isPlayer).map(h=>[h.id,h.team,Math.round(h.pos.x*10)/10,Math.round(h.pos.z*10)/10,h.alive?1:0])});return this.paused=i,{duration:Math.round(this.time*10)/10,samples:o,stats:{...this.aiCtx.stats},stuckLog:this.aiCtx.stuckLog??[],reinforceLog:this.aiCtx.reinforceLog??[],flankLog:this.aiCtx.flankLog??[]}}debugTeleport(t,e,n){const i=this.player;i.pos.set(t,U.groundHeight(t,e),e),i.vel.set(0,0,0),n!==void 0&&(this.playerState.yaw=n)}debugGod(t){this.godMode=t}debugNearestEnemy(){let t=null,e=1/0;const n=this.player;for(const i of this.units){if(!i.alive||i.team!==It)continue;const o=Math.hypot(i.pos.x-n.pos.x,i.pos.z-n.pos.z);o<e&&(e=o,t=i)}return t?{id:t.id,name:t.name,x:t.pos.x,y:t.pos.y,z:t.pos.z,dist:Math.round(e*100)/100,health:Math.round(t.health),spotT:Math.round(t.spotT*10)/10,enemyId:t.ai?t.ai.enemyId:-1,bubbleT:Math.round(t.bubbleT*10)/10}:null}debugWatchers(){return this.units.filter(e=>e.ai&&e.alive&&e.team===It&&e.ai.enemyId===0).map(e=>({id:e.id,name:e.name,x:Math.round(e.pos.x*10)/10,y:Math.round(e.pos.y*100)/100,z:Math.round(e.pos.z*10)/10,dy:Math.round((e.pos.y-this.player.pos.y)*100)/100,dist:Math.round(Math.hypot(e.pos.x-this.player.pos.x,e.pos.z-this.player.pos.z)*10)/10}))}debugAIInfo(){return this.units.filter(t=>t.ai).map(t=>({id:t.id,team:t.team,name:t.name,alive:t.alive,x:Math.round(t.pos.x*10)/10,y:Math.round(t.pos.y*10)/10,z:Math.round(t.pos.z*10)/10,mode:t.ai.mode,cover:t.ai.coverIdx,peeking:t.ai.peekT>0,entry:t.ai.entryNode,target:t.ai.targetPoint,enemy:t.ai.enemyId,kills:t.kills,deaths:t.deaths,health:Math.round(t.health)}))}debugAIStats(){const t=this.units.filter(e=>e.ai);return{stats:{...this.aiCtx.stats},coverMode:t.filter(e=>e.alive&&e.ai.mode==="cover").length,peeking:t.filter(e=>e.alive&&e.ai.mode==="cover"&&e.ai.peekT>0).length,captureMode:t.filter(e=>e.alive&&e.ai.mode==="capture").length,advanceMode:t.filter(e=>e.alive&&e.ai.mode==="advance").length}}debugSetLook(t,e){this.playerState.yaw=t,this.playerState.pitch=e}debugDamagePlayer(t,e){this.player.spawnProtect=0,this.godMode=!1;let n=new A(-1,0,0);if(e){const i=Math.hypot(e[0],e[1])||1;n=new A(-e[0]/i,0,-e[1]/i)}this.damageUnit(this.player,t,null,{headshot:!1,dir:n,impulse:7})}debugKillPlayerBy(t){const e=this.units[t];if(!e||!e.alive||e.team!==It)return!1;this.player.spawnProtect=0,this.godMode=!1;const n=new A(this.player.pos.x-e.pos.x,0,this.player.pos.z-e.pos.z).normalize();return this.damageUnit(this.player,500,e,{headshot:!1,dir:n,impulse:6.4}),!0}debugSetHealth(t){this.player.health=te(t,1,100),this.player.lastDamageTime=this.time}debugExplodeAt(t,e){const n=U.groundHeight(t,e)+.35,i=this.player.kills;return this.explode(new A(t,n,e),lt,!0),{killed:this.player.kills-i,lastLaunch:this.lastLaunch}}debugExplodeNearestEnemy(){const t=this.player;let e=null,n=1/0;for(const r of this.units){if(!r.alive||r.team!==It||r.spawnProtect>0)continue;const a=Math.hypot(r.pos.x-t.pos.x,r.pos.z-t.pos.z);a<n&&(n=a,e=r)}if(!e)return{killed:0,lastLaunch:this.lastLaunch,name:""};const i=e.name,o=this.player.kills;return this.explode(new A(e.pos.x,e.pos.y+.5,e.pos.z),lt,!0),{killed:this.player.kills-o,lastLaunch:this.lastLaunch,name:i}}debugForceControl(t,e){this.control[t]=te(e,-1,1)}debugSetTickets(t,e){this.tickets[0]=t,this.tickets[1]=e}debugFps(){return this.fpsEstimate}fpsEstimate=0;fpsFrames=0;fpsTime=0;noteFrame(t){this.fpsFrames++,this.fpsTime+=t,this.fpsTime>=.5&&(this.fpsEstimate=Math.round(this.fpsFrames/this.fpsTime),this.fpsFrames=0,this.fpsTime=0)}}const A1=document.getElementById("game"),$t=new T1(A1),jh=document.getElementById("map-desc");jh&&(jh.innerHTML=U.id==="ridge"?"低模玩具兵 <b>24 v 24</b> 征服模式 ·「断岭边境」：500×330m 原创五旗战场——西岸旧镇 A、北坡泵站 B、中央双层渠桥 C、南岸货场 D、东岸料场 E；旧引水渠、货运支线、北台地与南货场切成多路纵深，抢下 <b>A～E</b> 五座据点把对方 <b>250 票</b>打到归零。":"低模玩具兵 <b>12 v 12</b> 征服模式 ·「玩具边境 v3 · 里海回声」：西线检查站与东线加油站隔图相望，北线松林仓库、中线信号铁塔山，双溪四桥两浅滩、八段交通壕把战场切成北中南三条战线——抢下 <b>A～D</b> 四座据点，把对方 <b>250 票</b>打到归零。");window.__wobble={game:$t,start:()=>$t.startGame(),snapshot:()=>$t.debugSnapshot(),teleport:(s,t,e)=>$t.debugTeleport(s,t,e),look:(s,t)=>$t.debugSetLook(s,t),damagePlayer:(s,t)=>$t.debugDamagePlayer(s,t),killPlayerBy:s=>$t.debugKillPlayerBy(s),setHealth:s=>$t.debugSetHealth(s),explodeAt:(s,t)=>$t.debugExplodeAt(s,t),explodeNearest:()=>$t.debugExplodeNearestEnemy(),watchers:()=>$t.debugWatchers(),world:()=>$t.debugWorldInfo(),unit:s=>$t.debugUnitInfo(s),ray:(s,t,e,n,i,o,r)=>{const a=new A(s,t,e),l=new A(n,i,o).normalize(),c=$t.world.raycast(a,l,r);return c?Math.round(c.t*100)/100:null},terrain:(s,t)=>U.terrainHeight(s,t),ground:(s,t)=>U.groundHeight(s,t),bridge:(s,t)=>U.bridgeSurface(s,t),streamZ:s=>U.features.streamZ(s),god:s=>$t.debugGod(s),nearestEnemy:()=>$t.debugNearestEnemy(),aiInfo:()=>$t.debugAIInfo(),aiStats:()=>$t.debugAIStats(),forceControl:(s,t)=>$t.debugForceControl(s,t),setTickets:(s,t)=>$t.debugSetTickets(s,t),selectDeploy:s=>$t.selectDeploy(s),confirmDeploy:()=>$t.confirmDeploy(),restart:()=>$t.restart(),pause:()=>$t.pause(),resume:()=>$t.resume(),fps:()=>$t.debugFps(),render:()=>$t.debugRenderInfo(),throwEnemyNadeAt:(s,t,e)=>$t.debugThrowEnemyNadeAt(s,t,e),forceAIGrenade:()=>$t.debugForceAIGrenade(),inBounds:(s,t,e)=>U.inBounds(s,t,e),get playPoly(){return U.features.playPoly},get mapBounds(){return U.features.bounds},get tower(){return U.features.tower},get points(){return U.points.map(s=>({id:s.id,desc:s.desc,x:s.x,y:s.y,z:s.z}))},get mapId(){return $t.mapId},get teamSize(){return $t.teamSize},get deployHome(){return U.deployHome},get deployVanguard(){return U.deployVanguard},sim:(s,t=1,e=1/30)=>$t.debugRunSim(s,t,e),deployLabel:s=>$t.deployLabel(s),squads:()=>$t.aiCtx.squads??[],navAudit:()=>$t.world.navAudit?.()??[],path:(s,t,e,n)=>U.getPathToPoint(s,t,e,n)};
