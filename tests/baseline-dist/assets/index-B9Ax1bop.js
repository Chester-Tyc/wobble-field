(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const r of i)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&n(o)}).observe(document,{childList:!0,subtree:!0});function e(i){const r={};return i.integrity&&(r.integrity=i.integrity),i.referrerPolicy&&(r.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?r.credentials="include":i.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(i){if(i.ep)return;i.ep=!0;const r=e(i);fetch(i.href,r)}})();/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Pa="170",jh=0,ul=1,Qh=2,Kc=1,Jc=2,zn=3,si=0,ke=1,Ie=2,ti=0,Qi=1,Rr=2,dl=3,fl=4,tu=5,_i=100,eu=101,nu=102,iu=103,su=104,ru=200,ou=201,au=202,lu=203,Oo=204,Bo=205,cu=206,hu=207,uu=208,du=209,fu=210,pu=211,mu=212,gu=213,_u=214,ko=0,Ho=1,Vo=2,ns=3,Go=4,Wo=5,Xo=6,Yo=7,La=0,vu=1,xu=2,ei=0,Mu=1,yu=2,Su=3,jc=4,bu=5,wu=6,Eu=7,Qc=300,is=301,ss=302,qo=303,$o=304,Hr=306,Zo=1e3,xi=1001,Ko=1002,Je=1003,Tu=1004,Xs=1005,bn=1006,Yr=1007,Mi=1008,Bn=1009,th=1010,eh=1011,zs=1012,Da=1013,wi=1014,wn=1015,Bs=1016,Ia=1017,Ua=1018,rs=1020,nh=35902,ih=1021,sh=1022,pn=1023,rh=1024,oh=1025,ts=1026,os=1027,Na=1028,za=1029,ah=1030,Fa=1031,Oa=1033,yr=33776,Sr=33777,br=33778,wr=33779,Jo=35840,jo=35841,Qo=35842,ta=35843,ea=36196,na=37492,ia=37496,sa=37808,ra=37809,oa=37810,aa=37811,la=37812,ca=37813,ha=37814,ua=37815,da=37816,fa=37817,pa=37818,ma=37819,ga=37820,_a=37821,Er=36492,va=36494,xa=36495,lh=36283,Ma=36284,ya=36285,Sa=36286,Au=3200,Cu=3201,ch=0,Ru=1,Jn="",Be="srgb",ls="srgb-linear",Vr="linear",re="srgb",Ci=7680,pl=519,Pu=512,Lu=513,Du=514,hh=515,Iu=516,Uu=517,Nu=518,zu=519,ba=35044,ml="300 es",Fn=2e3,Pr=2001;class cs{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const i=this._listeners[t];if(i!==void 0){const r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const n=this._listeners[t.type];if(n!==void 0){t.target=this;const i=n.slice(0);for(let r=0,o=i.length;r<o;r++)i[r].call(this,t);t.target=null}}}const Pe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],qr=Math.PI/180,wa=180/Math.PI;function ni(){const s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Pe[s&255]+Pe[s>>8&255]+Pe[s>>16&255]+Pe[s>>24&255]+"-"+Pe[t&255]+Pe[t>>8&255]+"-"+Pe[t>>16&15|64]+Pe[t>>24&255]+"-"+Pe[e&63|128]+Pe[e>>8&255]+"-"+Pe[e>>16&255]+Pe[e>>24&255]+Pe[n&255]+Pe[n>>8&255]+Pe[n>>16&255]+Pe[n>>24&255]).toLowerCase()}function Ae(s,t,e){return Math.max(t,Math.min(e,s))}function Fu(s,t){return(s%t+t)%t}function $r(s,t,e){return(1-e)*s+e*t}function yn(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function oe(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}class ct{constructor(t=0,e=0){ct.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Ae(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*i+t.x,this.y=r*i+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class kt{constructor(t,e,n,i,r,o,a,l,c){kt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,o,a,l,c)}set(t,e,n,i,r,o,a,l,c){const h=this.elements;return h[0]=t,h[1]=i,h[2]=a,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],g=n[8],_=i[0],m=i[3],p=i[6],v=i[1],y=i[4],x=i[7],D=i[2],E=i[5],T=i[8];return r[0]=o*_+a*v+l*D,r[3]=o*m+a*y+l*E,r[6]=o*p+a*x+l*T,r[1]=c*_+h*v+u*D,r[4]=c*m+h*y+u*E,r[7]=c*p+h*x+u*T,r[2]=d*_+f*v+g*D,r[5]=d*m+f*y+g*E,r[8]=d*p+f*x+g*T,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-n*r*h+n*a*l+i*r*c-i*o*l}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=h*o-a*c,d=a*l-h*r,f=c*r-o*l,g=e*u+n*d+i*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/g;return t[0]=u*_,t[1]=(i*c-h*n)*_,t[2]=(a*n-i*o)*_,t[3]=d*_,t[4]=(h*e-i*l)*_,t[5]=(i*r-a*e)*_,t[6]=f*_,t[7]=(n*l-c*e)*_,t[8]=(o*e-n*r)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,o,a){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+t,-i*c,i*l,-i*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Zr.makeScale(t,e)),this}rotate(t){return this.premultiply(Zr.makeRotation(-t)),this}translate(t,e){return this.premultiply(Zr.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Zr=new kt;function uh(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function Lr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function Ou(){const s=Lr("canvas");return s.style.display="block",s}const gl={};function Ts(s){s in gl||(gl[s]=!0,console.warn(s))}function Bu(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function ku(s){const t=s.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Hu(s){const t=s.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const Jt={enabled:!0,workingColorSpace:ls,spaces:{},convert:function(s,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===re&&(s.r=On(s.r),s.g=On(s.g),s.b=On(s.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(s.applyMatrix3(this.spaces[t].toXYZ),s.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===re&&(s.r=es(s.r),s.g=es(s.g),s.b=es(s.b))),s},fromWorkingColorSpace:function(s,t){return this.convert(s,this.workingColorSpace,t)},toWorkingColorSpace:function(s,t){return this.convert(s,t,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Jn?Vr:this.spaces[s].transfer},getLuminanceCoefficients:function(s,t=this.workingColorSpace){return s.fromArray(this.spaces[t].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,t,e){return s.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}};function On(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function es(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}const _l=[.64,.33,.3,.6,.15,.06],vl=[.2126,.7152,.0722],xl=[.3127,.329],Ml=new kt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),yl=new kt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);Jt.define({[ls]:{primaries:_l,whitePoint:xl,transfer:Vr,toXYZ:Ml,fromXYZ:yl,luminanceCoefficients:vl,workingColorSpaceConfig:{unpackColorSpace:Be},outputColorSpaceConfig:{drawingBufferColorSpace:Be}},[Be]:{primaries:_l,whitePoint:xl,transfer:re,toXYZ:Ml,fromXYZ:yl,luminanceCoefficients:vl,outputColorSpaceConfig:{drawingBufferColorSpace:Be}}});let Ri;class Vu{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Ri===void 0&&(Ri=Lr("canvas")),Ri.width=t.width,Ri.height=t.height;const n=Ri.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Ri}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Lr("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let o=0;o<r.length;o++)r[o]=On(r[o]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(On(e[n]/255)*255):e[n]=On(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Gu=0;class dh{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Gu++}),this.uuid=ni(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let o=0,a=i.length;o<a;o++)i[o].isDataTexture?r.push(Kr(i[o].image)):r.push(Kr(i[o]))}else r=Kr(i);n.url=r}return e||(t.images[this.uuid]=n),n}}function Kr(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Vu.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Wu=0;class Ne extends cs{constructor(t=Ne.DEFAULT_IMAGE,e=Ne.DEFAULT_MAPPING,n=xi,i=xi,r=bn,o=Mi,a=pn,l=Bn,c=Ne.DEFAULT_ANISOTROPY,h=Jn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Wu++}),this.uuid=ni(),this.name="",this.source=new dh(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new ct(0,0),this.repeat=new ct(1,1),this.center=new ct(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new kt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Qc)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Zo:t.x=t.x-Math.floor(t.x);break;case xi:t.x=t.x<0?0:1;break;case Ko:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Zo:t.y=t.y-Math.floor(t.y);break;case xi:t.y=t.y<0?0:1;break;case Ko:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Ne.DEFAULT_IMAGE=null;Ne.DEFAULT_MAPPING=Qc;Ne.DEFAULT_ANISOTROPY=1;class _e{constructor(t=0,e=0,n=0,i=1){_e.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*i+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*i+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*i+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*i+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r;const l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],g=l[9],_=l[2],m=l[6],p=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-_)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+_)<.1&&Math.abs(g+m)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const y=(c+1)/2,x=(f+1)/2,D=(p+1)/2,E=(h+d)/4,T=(u+_)/4,P=(g+m)/4;return y>x&&y>D?y<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(y),i=E/n,r=T/n):x>D?x<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(x),n=E/i,r=P/i):D<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(D),n=T/r,i=P/r),this.set(n,i,r,e),this}let v=Math.sqrt((m-g)*(m-g)+(u-_)*(u-_)+(d-h)*(d-h));return Math.abs(v)<.001&&(v=1),this.x=(m-g)/v,this.y=(u-_)/v,this.z=(d-h)/v,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Xu extends cs{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new _e(0,0,t,e),this.scissorTest=!1,this.viewport=new _e(0,0,t,e);const i={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:bn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new Ne(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,i=t.textures.length;n<i;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new dh(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Ei extends Xu{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class fh extends Ne{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Je,this.minFilter=Je,this.wrapR=xi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Yu extends Ne{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Je,this.minFilter=Je,this.wrapR=xi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Tn{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,o,a){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3];const d=r[o+0],f=r[o+1],g=r[o+2],_=r[o+3];if(a===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(a===1){t[e+0]=d,t[e+1]=f,t[e+2]=g,t[e+3]=_;return}if(u!==_||l!==d||c!==f||h!==g){let m=1-a;const p=l*d+c*f+h*g+u*_,v=p>=0?1:-1,y=1-p*p;if(y>Number.EPSILON){const D=Math.sqrt(y),E=Math.atan2(D,p*v);m=Math.sin(m*E)/D,a=Math.sin(a*E)/D}const x=a*v;if(l=l*m+d*x,c=c*m+f*x,h=h*m+g*x,u=u*m+_*x,m===1-a){const D=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=D,c*=D,h*=D,u*=D}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,r,o){const a=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=r[o],d=r[o+1],f=r[o+2],g=r[o+3];return t[e]=a*g+h*u+l*f-c*d,t[e+1]=l*g+h*d+c*u-a*f,t[e+2]=c*g+h*f+a*d-l*u,t[e+3]=h*g-a*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,i=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(i/2),u=a(r/2),d=l(n/2),f=l(i/2),g=l(r/2);switch(o){case"XYZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"YXZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"ZXY":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"ZYX":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"YZX":this._x=d*h*u+c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u-d*f*g;break;case"XZY":this._x=d*h*u-c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u+d*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],i=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+a+u;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(o-i)*f}else if(n>a&&n>u){const f=2*Math.sqrt(1+n-a-u);this._w=(h-l)/f,this._x=.25*f,this._y=(i+o)/f,this._z=(r+c)/f}else if(a>u){const f=2*Math.sqrt(1+a-n-u);this._w=(r-c)/f,this._x=(i+o)/f,this._y=.25*f,this._z=(l+h)/f}else{const f=2*Math.sqrt(1+u-n-a);this._w=(o-i)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Ae(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,i=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+o*a+i*c-r*l,this._y=i*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-i*a,this._w=o*h-n*a-i*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,i=this._y,r=this._z,o=this._w;let a=o*t._w+n*t._x+i*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=i,this._z=r,this;const l=1-a*a;if(l<=Number.EPSILON){const f=1-e;return this._w=f*o+e*this._w,this._x=f*n+e*this._x,this._y=f*i+e*this._y,this._z=f*r+e*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,a),u=Math.sin((1-e)*h)/c,d=Math.sin(e*h)/c;return this._w=o*u+this._w*d,this._x=n*u+this._x*d,this._y=i*u+this._y*d,this._z=r*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class C{constructor(t=0,e=0,n=0){C.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Sl.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Sl.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*o,this}applyQuaternion(t){const e=this.x,n=this.y,i=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*i-a*n),h=2*(a*e-r*i),u=2*(r*n-o*e);return this.x=e+l*c+o*u-a*h,this.y=n+l*h+a*c-r*u,this.z=i+l*u+r*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,i=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=i*l-r*a,this.y=r*o-n*l,this.z=n*a-i*o,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Jr.copy(this).projectOnVector(t),this.sub(Jr)}reflect(t){return this.sub(Jr.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Ae(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Jr=new C,Sl=new Tn;class Ti{constructor(t=new C(1/0,1/0,1/0),e=new C(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(hn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(hn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=hn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,hn):hn.fromBufferAttribute(r,o),hn.applyMatrix4(t.matrixWorld),this.expandByPoint(hn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ys.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ys.copy(n.boundingBox)),Ys.applyMatrix4(t.matrixWorld),this.union(Ys)}const i=t.children;for(let r=0,o=i.length;r<o;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,hn),hn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(ps),qs.subVectors(this.max,ps),Pi.subVectors(t.a,ps),Li.subVectors(t.b,ps),Di.subVectors(t.c,ps),Vn.subVectors(Li,Pi),Gn.subVectors(Di,Li),li.subVectors(Pi,Di);let e=[0,-Vn.z,Vn.y,0,-Gn.z,Gn.y,0,-li.z,li.y,Vn.z,0,-Vn.x,Gn.z,0,-Gn.x,li.z,0,-li.x,-Vn.y,Vn.x,0,-Gn.y,Gn.x,0,-li.y,li.x,0];return!jr(e,Pi,Li,Di,qs)||(e=[1,0,0,0,1,0,0,0,1],!jr(e,Pi,Li,Di,qs))?!1:($s.crossVectors(Vn,Gn),e=[$s.x,$s.y,$s.z],jr(e,Pi,Li,Di,qs))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,hn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(hn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Pn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Pn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Pn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Pn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Pn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Pn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Pn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Pn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Pn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const Pn=[new C,new C,new C,new C,new C,new C,new C,new C],hn=new C,Ys=new Ti,Pi=new C,Li=new C,Di=new C,Vn=new C,Gn=new C,li=new C,ps=new C,qs=new C,$s=new C,ci=new C;function jr(s,t,e,n,i){for(let r=0,o=s.length-3;r<=o;r+=3){ci.fromArray(s,r);const a=i.x*Math.abs(ci.x)+i.y*Math.abs(ci.y)+i.z*Math.abs(ci.z),l=t.dot(ci),c=e.dot(ci),h=n.dot(ci);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}const qu=new Ti,ms=new C,Qr=new C;class ks{constructor(t=new C,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):qu.setFromPoints(t).getCenter(n);let i=0;for(let r=0,o=t.length;r<o;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ms.subVectors(t,this.center);const e=ms.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(ms,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Qr.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ms.copy(t.center).add(Qr)),this.expandByPoint(ms.copy(t.center).sub(Qr))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Ln=new C,to=new C,Zs=new C,Wn=new C,eo=new C,Ks=new C,no=new C;class $u{constructor(t=new C,e=new C(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ln)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Ln.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ln.copy(this.origin).addScaledVector(this.direction,e),Ln.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){to.copy(t).add(e).multiplyScalar(.5),Zs.copy(e).sub(t).normalize(),Wn.copy(this.origin).sub(to);const r=t.distanceTo(e)*.5,o=-this.direction.dot(Zs),a=Wn.dot(this.direction),l=-Wn.dot(Zs),c=Wn.lengthSq(),h=Math.abs(1-o*o);let u,d,f,g;if(h>0)if(u=o*l-a,d=o*a-l,g=r*h,u>=0)if(d>=-g)if(d<=g){const _=1/h;u*=_,d*=_,f=u*(u+o*d+2*a)+d*(o*u+d+2*l)+c}else d=r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d<=-g?(u=Math.max(0,-(-o*r+a)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=g?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(o*r+a)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=o>0?-r:r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(to).addScaledVector(Zs,d),f}intersectSphere(t,e){Ln.subVectors(t.center,this.origin);const n=Ln.dot(this.direction),i=Ln.dot(Ln)-n*n,r=t.radius*t.radius;if(i>r)return null;const o=Math.sqrt(r-i),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,o,a,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,i=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,i=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,o=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,o=(t.min.y-d.y)*h),n>o||r>i||((r>n||isNaN(n))&&(n=r),(o<i||isNaN(i))&&(i=o),u>=0?(a=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(a=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),n>l||a>i)||((a>n||n!==n)&&(n=a),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Ln)!==null}intersectTriangle(t,e,n,i,r){eo.subVectors(e,t),Ks.subVectors(n,t),no.crossVectors(eo,Ks);let o=this.direction.dot(no),a;if(o>0){if(i)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Wn.subVectors(this.origin,t);const l=a*this.direction.dot(Ks.crossVectors(Wn,Ks));if(l<0)return null;const c=a*this.direction.dot(eo.cross(Wn));if(c<0||l+c>o)return null;const h=-a*Wn.dot(no);return h<0?null:this.at(h/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class se{constructor(t,e,n,i,r,o,a,l,c,h,u,d,f,g,_,m){se.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,o,a,l,c,h,u,d,f,g,_,m)}set(t,e,n,i,r,o,a,l,c,h,u,d,f,g,_,m){const p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=i,p[1]=r,p[5]=o,p[9]=a,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=g,p[11]=_,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new se().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,i=1/Ii.setFromMatrixColumn(t,0).length(),r=1/Ii.setFromMatrixColumn(t,1).length(),o=1/Ii.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,i=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const d=o*h,f=o*u,g=a*h,_=a*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+g*c,e[5]=d-_*c,e[9]=-a*l,e[2]=_-d*c,e[6]=g+f*c,e[10]=o*l}else if(t.order==="YXZ"){const d=l*h,f=l*u,g=c*h,_=c*u;e[0]=d+_*a,e[4]=g*a-f,e[8]=o*c,e[1]=o*u,e[5]=o*h,e[9]=-a,e[2]=f*a-g,e[6]=_+d*a,e[10]=o*l}else if(t.order==="ZXY"){const d=l*h,f=l*u,g=c*h,_=c*u;e[0]=d-_*a,e[4]=-o*u,e[8]=g+f*a,e[1]=f+g*a,e[5]=o*h,e[9]=_-d*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){const d=o*h,f=o*u,g=a*h,_=a*u;e[0]=l*h,e[4]=g*c-f,e[8]=d*c+_,e[1]=l*u,e[5]=_*c+d,e[9]=f*c-g,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){const d=o*l,f=o*c,g=a*l,_=a*c;e[0]=l*h,e[4]=_-d*u,e[8]=g*u+f,e[1]=u,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=f*u+g,e[10]=d-_*u}else if(t.order==="XZY"){const d=o*l,f=o*c,g=a*l,_=a*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+_,e[5]=o*h,e[9]=f*u-g,e[2]=g*u-f,e[6]=a*h,e[10]=_*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Zu,t,Ku)}lookAt(t,e,n){const i=this.elements;return Ge.subVectors(t,e),Ge.lengthSq()===0&&(Ge.z=1),Ge.normalize(),Xn.crossVectors(n,Ge),Xn.lengthSq()===0&&(Math.abs(n.z)===1?Ge.x+=1e-4:Ge.z+=1e-4,Ge.normalize(),Xn.crossVectors(n,Ge)),Xn.normalize(),Js.crossVectors(Ge,Xn),i[0]=Xn.x,i[4]=Js.x,i[8]=Ge.x,i[1]=Xn.y,i[5]=Js.y,i[9]=Ge.y,i[2]=Xn.z,i[6]=Js.z,i[10]=Ge.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],g=n[2],_=n[6],m=n[10],p=n[14],v=n[3],y=n[7],x=n[11],D=n[15],E=i[0],T=i[4],P=i[8],S=i[12],M=i[1],L=i[5],H=i[9],R=i[13],U=i[2],I=i[6],z=i[10],k=i[14],G=i[3],Q=i[7],et=i[11],rt=i[15];return r[0]=o*E+a*M+l*U+c*G,r[4]=o*T+a*L+l*I+c*Q,r[8]=o*P+a*H+l*z+c*et,r[12]=o*S+a*R+l*k+c*rt,r[1]=h*E+u*M+d*U+f*G,r[5]=h*T+u*L+d*I+f*Q,r[9]=h*P+u*H+d*z+f*et,r[13]=h*S+u*R+d*k+f*rt,r[2]=g*E+_*M+m*U+p*G,r[6]=g*T+_*L+m*I+p*Q,r[10]=g*P+_*H+m*z+p*et,r[14]=g*S+_*R+m*k+p*rt,r[3]=v*E+y*M+x*U+D*G,r[7]=v*T+y*L+x*I+D*Q,r[11]=v*P+y*H+x*z+D*et,r[15]=v*S+y*R+x*k+D*rt,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],g=t[3],_=t[7],m=t[11],p=t[15];return g*(+r*l*u-i*c*u-r*a*d+n*c*d+i*a*f-n*l*f)+_*(+e*l*f-e*c*d+r*o*d-i*o*f+i*c*h-r*l*h)+m*(+e*c*u-e*a*f-r*o*u+n*o*f+r*a*h-n*c*h)+p*(-i*a*h-e*l*u+e*a*d+i*o*u-n*o*d+n*l*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],g=t[12],_=t[13],m=t[14],p=t[15],v=u*m*c-_*d*c+_*l*f-a*m*f-u*l*p+a*d*p,y=g*d*c-h*m*c-g*l*f+o*m*f+h*l*p-o*d*p,x=h*_*c-g*u*c+g*a*f-o*_*f-h*a*p+o*u*p,D=g*u*l-h*_*l-g*a*d+o*_*d+h*a*m-o*u*m,E=e*v+n*y+i*x+r*D;if(E===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const T=1/E;return t[0]=v*T,t[1]=(_*d*r-u*m*r-_*i*f+n*m*f+u*i*p-n*d*p)*T,t[2]=(a*m*r-_*l*r+_*i*c-n*m*c-a*i*p+n*l*p)*T,t[3]=(u*l*r-a*d*r-u*i*c+n*d*c+a*i*f-n*l*f)*T,t[4]=y*T,t[5]=(h*m*r-g*d*r+g*i*f-e*m*f-h*i*p+e*d*p)*T,t[6]=(g*l*r-o*m*r-g*i*c+e*m*c+o*i*p-e*l*p)*T,t[7]=(o*d*r-h*l*r+h*i*c-e*d*c-o*i*f+e*l*f)*T,t[8]=x*T,t[9]=(g*u*r-h*_*r-g*n*f+e*_*f+h*n*p-e*u*p)*T,t[10]=(o*_*r-g*a*r+g*n*c-e*_*c-o*n*p+e*a*p)*T,t[11]=(h*a*r-o*u*r-h*n*c+e*u*c+o*n*f-e*a*f)*T,t[12]=D*T,t[13]=(h*_*i-g*u*i+g*n*d-e*_*d-h*n*m+e*u*m)*T,t[14]=(g*a*i-o*_*i-g*n*l+e*_*l+o*n*m-e*a*m)*T,t[15]=(o*u*i-h*a*i+h*n*l-e*u*l-o*n*d+e*a*d)*T,this}scale(t){const e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),i=Math.sin(e),r=1-n,o=t.x,a=t.y,l=t.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-i*l,c*l+i*a,0,c*a+i*l,h*a+n,h*l-i*o,0,c*l-i*a,h*l+i*o,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,o){return this.set(1,n,r,0,t,1,o,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){const i=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,h=o+o,u=a+a,d=r*c,f=r*h,g=r*u,_=o*h,m=o*u,p=a*u,v=l*c,y=l*h,x=l*u,D=n.x,E=n.y,T=n.z;return i[0]=(1-(_+p))*D,i[1]=(f+x)*D,i[2]=(g-y)*D,i[3]=0,i[4]=(f-x)*E,i[5]=(1-(d+p))*E,i[6]=(m+v)*E,i[7]=0,i[8]=(g+y)*T,i[9]=(m-v)*T,i[10]=(1-(d+_))*T,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){const i=this.elements;let r=Ii.set(i[0],i[1],i[2]).length();const o=Ii.set(i[4],i[5],i[6]).length(),a=Ii.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),t.x=i[12],t.y=i[13],t.z=i[14],un.copy(this);const c=1/r,h=1/o,u=1/a;return un.elements[0]*=c,un.elements[1]*=c,un.elements[2]*=c,un.elements[4]*=h,un.elements[5]*=h,un.elements[6]*=h,un.elements[8]*=u,un.elements[9]*=u,un.elements[10]*=u,e.setFromRotationMatrix(un),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,i,r,o,a=Fn){const l=this.elements,c=2*r/(e-t),h=2*r/(n-i),u=(e+t)/(e-t),d=(n+i)/(n-i);let f,g;if(a===Fn)f=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===Pr)f=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,i,r,o,a=Fn){const l=this.elements,c=1/(e-t),h=1/(n-i),u=1/(o-r),d=(e+t)*c,f=(n+i)*h;let g,_;if(a===Fn)g=(o+r)*u,_=-2*u;else if(a===Pr)g=r*u,_=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-d,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-f,l[2]=0,l[6]=0,l[10]=_,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const Ii=new C,un=new se,Zu=new C(0,0,0),Ku=new C(1,1,1),Xn=new C,Js=new C,Ge=new C,bl=new se,wl=new Tn;class He{constructor(t=0,e=0,n=0,i=He.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const i=t.elements,r=i[0],o=i[4],a=i[8],l=i[1],c=i[5],h=i[9],u=i[2],d=i[6],f=i[10];switch(e){case"XYZ":this._y=Math.asin(Ae(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Ae(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ae(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Ae(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Ae(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-Ae(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return bl.makeRotationFromQuaternion(t),this.setFromRotationMatrix(bl,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return wl.setFromEuler(this),this.setFromQuaternion(wl,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}He.DEFAULT_ORDER="XYZ";class ph{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let Ju=0;const El=new C,Ui=new Tn,Dn=new se,js=new C,gs=new C,ju=new C,Qu=new Tn,Tl=new C(1,0,0),Al=new C(0,1,0),Cl=new C(0,0,1),Rl={type:"added"},td={type:"removed"},Ni={type:"childadded",child:null},io={type:"childremoved",child:null};class Se extends cs{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Ju++}),this.uuid=ni(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Se.DEFAULT_UP.clone();const t=new C,e=new He,n=new Tn,i=new C(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new se},normalMatrix:{value:new kt}}),this.matrix=new se,this.matrixWorld=new se,this.matrixAutoUpdate=Se.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Se.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ph,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ui.setFromAxisAngle(t,e),this.quaternion.multiply(Ui),this}rotateOnWorldAxis(t,e){return Ui.setFromAxisAngle(t,e),this.quaternion.premultiply(Ui),this}rotateX(t){return this.rotateOnAxis(Tl,t)}rotateY(t){return this.rotateOnAxis(Al,t)}rotateZ(t){return this.rotateOnAxis(Cl,t)}translateOnAxis(t,e){return El.copy(t).applyQuaternion(this.quaternion),this.position.add(El.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Tl,t)}translateY(t){return this.translateOnAxis(Al,t)}translateZ(t){return this.translateOnAxis(Cl,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Dn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?js.copy(t):js.set(t,e,n);const i=this.parent;this.updateWorldMatrix(!0,!1),gs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Dn.lookAt(gs,js,this.up):Dn.lookAt(js,gs,this.up),this.quaternion.setFromRotationMatrix(Dn),i&&(Dn.extractRotation(i.matrixWorld),Ui.setFromRotationMatrix(Dn),this.quaternion.premultiply(Ui.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Rl),Ni.child=t,this.dispatchEvent(Ni),Ni.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(td),io.child=t,this.dispatchEvent(io),io.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Dn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Dn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Dn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Rl),Ni.child=t,this.dispatchEvent(Ni),Ni.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){const o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const i=this.children;for(let r=0,o=i.length;r<o;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(gs,t,ju),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(gs,Qu,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const i=this.children;for(let r=0,o=i.length;r<o;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));i.material=a}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){const l=this.animations[a];i.animations.push(r(t.animations,l))}}if(e){const a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),u=o(t.shapes),d=o(t.skeletons),f=o(t.animations),g=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=i,n;function o(a){const l=[];for(const c in a){const h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const i=t.children[n];this.add(i.clone())}return this}}Se.DEFAULT_UP=new C(0,1,0);Se.DEFAULT_MATRIX_AUTO_UPDATE=!0;Se.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const dn=new C,In=new C,so=new C,Un=new C,zi=new C,Fi=new C,Pl=new C,ro=new C,oo=new C,ao=new C,lo=new _e,co=new _e,ho=new _e;class on{constructor(t=new C,e=new C,n=new C){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),dn.subVectors(t,e),i.cross(dn);const r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){dn.subVectors(i,e),In.subVectors(n,e),so.subVectors(t,e);const o=dn.dot(dn),a=dn.dot(In),l=dn.dot(so),c=In.dot(In),h=In.dot(so),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;const d=1/u,f=(c*l-a*h)*d,g=(o*h-a*l)*d;return r.set(1-f-g,g,f)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,Un)===null?!1:Un.x>=0&&Un.y>=0&&Un.x+Un.y<=1}static getInterpolation(t,e,n,i,r,o,a,l){return this.getBarycoord(t,e,n,i,Un)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Un.x),l.addScaledVector(o,Un.y),l.addScaledVector(a,Un.z),l)}static getInterpolatedAttribute(t,e,n,i,r,o){return lo.setScalar(0),co.setScalar(0),ho.setScalar(0),lo.fromBufferAttribute(t,e),co.fromBufferAttribute(t,n),ho.fromBufferAttribute(t,i),o.setScalar(0),o.addScaledVector(lo,r.x),o.addScaledVector(co,r.y),o.addScaledVector(ho,r.z),o}static isFrontFacing(t,e,n,i){return dn.subVectors(n,e),In.subVectors(t,e),dn.cross(In).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return dn.subVectors(this.c,this.b),In.subVectors(this.a,this.b),dn.cross(In).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return on.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return on.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return on.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return on.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return on.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,i=this.b,r=this.c;let o,a;zi.subVectors(i,n),Fi.subVectors(r,n),ro.subVectors(t,n);const l=zi.dot(ro),c=Fi.dot(ro);if(l<=0&&c<=0)return e.copy(n);oo.subVectors(t,i);const h=zi.dot(oo),u=Fi.dot(oo);if(h>=0&&u<=h)return e.copy(i);const d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return o=l/(l-h),e.copy(n).addScaledVector(zi,o);ao.subVectors(t,r);const f=zi.dot(ao),g=Fi.dot(ao);if(g>=0&&f<=g)return e.copy(r);const _=f*c-l*g;if(_<=0&&c>=0&&g<=0)return a=c/(c-g),e.copy(n).addScaledVector(Fi,a);const m=h*g-f*u;if(m<=0&&u-h>=0&&f-g>=0)return Pl.subVectors(r,i),a=(u-h)/(u-h+(f-g)),e.copy(i).addScaledVector(Pl,a);const p=1/(m+_+d);return o=_*p,a=d*p,e.copy(n).addScaledVector(zi,o).addScaledVector(Fi,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const mh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Yn={h:0,s:0,l:0},Qs={h:0,s:0,l:0};function uo(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}class Et{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Be){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Jt.toWorkingColorSpace(this,e),this}setRGB(t,e,n,i=Jt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Jt.toWorkingColorSpace(this,i),this}setHSL(t,e,n,i=Jt.workingColorSpace){if(t=Fu(t,1),e=Ae(e,0,1),n=Ae(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=uo(o,r,t+1/3),this.g=uo(o,r,t),this.b=uo(o,r,t-1/3)}return Jt.toWorkingColorSpace(this,i),this}setStyle(t,e=Be){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const o=i[1],a=i[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=i[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Be){const n=mh[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=On(t.r),this.g=On(t.g),this.b=On(t.b),this}copyLinearToSRGB(t){return this.r=es(t.r),this.g=es(t.g),this.b=es(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Be){return Jt.fromWorkingColorSpace(Le.copy(this),t),Math.round(Ae(Le.r*255,0,255))*65536+Math.round(Ae(Le.g*255,0,255))*256+Math.round(Ae(Le.b*255,0,255))}getHexString(t=Be){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Jt.workingColorSpace){Jt.fromWorkingColorSpace(Le.copy(this),e);const n=Le.r,i=Le.g,r=Le.b,o=Math.max(n,i,r),a=Math.min(n,i,r);let l,c;const h=(a+o)/2;if(a===o)l=0,c=0;else{const u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case n:l=(i-r)/u+(i<r?6:0);break;case i:l=(r-n)/u+2;break;case r:l=(n-i)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=Jt.workingColorSpace){return Jt.fromWorkingColorSpace(Le.copy(this),e),t.r=Le.r,t.g=Le.g,t.b=Le.b,t}getStyle(t=Be){Jt.fromWorkingColorSpace(Le.copy(this),t);const e=Le.r,n=Le.g,i=Le.b;return t!==Be?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(Yn),this.setHSL(Yn.h+t,Yn.s+e,Yn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Yn),t.getHSL(Qs);const n=$r(Yn.h,Qs.h,e),i=$r(Yn.s,Qs.s,e),r=$r(Yn.l,Qs.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Le=new Et;Et.NAMES=mh;let ed=0;class hs extends cs{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:ed++}),this.uuid=ni(),this.name="",this.blending=Qi,this.side=si,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Oo,this.blendDst=Bo,this.blendEquation=_i,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Et(0,0,0),this.blendAlpha=0,this.depthFunc=ns,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=pl,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ci,this.stencilZFail=Ci,this.stencilZPass=Ci,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Qi&&(n.blending=this.blending),this.side!==si&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Oo&&(n.blendSrc=this.blendSrc),this.blendDst!==Bo&&(n.blendDst=this.blendDst),this.blendEquation!==_i&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==ns&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==pl&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ci&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ci&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ci&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){const o=[];for(const a in r){const l=r[a];delete l.metadata,o.push(l)}return o}if(e){const r=i(t.textures),o=i(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class Ce extends hs{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new Et(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new He,this.combine=La,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const ye=new C,tr=new ct;class je{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=ba,this.updateRanges=[],this.gpuType=wn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)tr.fromBufferAttribute(this,e),tr.applyMatrix3(t),this.setXY(e,tr.x,tr.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)ye.fromBufferAttribute(this,e),ye.applyMatrix3(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)ye.fromBufferAttribute(this,e),ye.applyMatrix4(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ye.fromBufferAttribute(this,e),ye.applyNormalMatrix(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ye.fromBufferAttribute(this,e),ye.transformDirection(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=yn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=oe(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=yn(e,this.array)),e}setX(t,e){return this.normalized&&(e=oe(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=yn(e,this.array)),e}setY(t,e){return this.normalized&&(e=oe(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=yn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=oe(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=yn(e,this.array)),e}setW(t,e){return this.normalized&&(e=oe(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=oe(e,this.array),n=oe(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=oe(e,this.array),n=oe(n,this.array),i=oe(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=oe(e,this.array),n=oe(n,this.array),i=oe(i,this.array),r=oe(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==ba&&(t.usage=this.usage),t}}class gh extends je{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class _h extends je{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class Xt extends je{constructor(t,e,n){super(new Float32Array(t),e,n)}}let nd=0;const en=new se,fo=new Se,Oi=new C,We=new Ti,_s=new Ti,Te=new C;class be extends cs{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:nd++}),this.uuid=ni(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(uh(t)?_h:gh)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new kt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return en.makeRotationFromQuaternion(t),this.applyMatrix4(en),this}rotateX(t){return en.makeRotationX(t),this.applyMatrix4(en),this}rotateY(t){return en.makeRotationY(t),this.applyMatrix4(en),this}rotateZ(t){return en.makeRotationZ(t),this.applyMatrix4(en),this}translate(t,e,n){return en.makeTranslation(t,e,n),this.applyMatrix4(en),this}scale(t,e,n){return en.makeScale(t,e,n),this.applyMatrix4(en),this}lookAt(t){return fo.lookAt(t),fo.updateMatrix(),this.applyMatrix4(fo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Oi).negate(),this.translate(Oi.x,Oi.y,Oi.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let i=0,r=t.length;i<r;i++){const o=t[i];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Xt(n,3))}else{for(let n=0,i=e.count;n<i;n++){const r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ti);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new C(-1/0,-1/0,-1/0),new C(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){const r=e[n];We.setFromBufferAttribute(r),this.morphTargetsRelative?(Te.addVectors(this.boundingBox.min,We.min),this.boundingBox.expandByPoint(Te),Te.addVectors(this.boundingBox.max,We.max),this.boundingBox.expandByPoint(Te)):(this.boundingBox.expandByPoint(We.min),this.boundingBox.expandByPoint(We.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ks);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new C,1/0);return}if(t){const n=this.boundingSphere.center;if(We.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){const a=e[r];_s.setFromBufferAttribute(a),this.morphTargetsRelative?(Te.addVectors(We.min,_s.min),We.expandByPoint(Te),Te.addVectors(We.max,_s.max),We.expandByPoint(Te)):(We.expandByPoint(_s.min),We.expandByPoint(_s.max))}We.getCenter(n);let i=0;for(let r=0,o=t.count;r<o;r++)Te.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(Te));if(e)for(let r=0,o=e.length;r<o;r++){const a=e[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)Te.fromBufferAttribute(a,c),l&&(Oi.fromBufferAttribute(t,c),Te.add(Oi)),i=Math.max(i,n.distanceToSquared(Te))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,i=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new je(new Float32Array(4*n.count),4));const o=this.getAttribute("tangent"),a=[],l=[];for(let P=0;P<n.count;P++)a[P]=new C,l[P]=new C;const c=new C,h=new C,u=new C,d=new ct,f=new ct,g=new ct,_=new C,m=new C;function p(P,S,M){c.fromBufferAttribute(n,P),h.fromBufferAttribute(n,S),u.fromBufferAttribute(n,M),d.fromBufferAttribute(r,P),f.fromBufferAttribute(r,S),g.fromBufferAttribute(r,M),h.sub(c),u.sub(c),f.sub(d),g.sub(d);const L=1/(f.x*g.y-g.x*f.y);isFinite(L)&&(_.copy(h).multiplyScalar(g.y).addScaledVector(u,-f.y).multiplyScalar(L),m.copy(u).multiplyScalar(f.x).addScaledVector(h,-g.x).multiplyScalar(L),a[P].add(_),a[S].add(_),a[M].add(_),l[P].add(m),l[S].add(m),l[M].add(m))}let v=this.groups;v.length===0&&(v=[{start:0,count:t.count}]);for(let P=0,S=v.length;P<S;++P){const M=v[P],L=M.start,H=M.count;for(let R=L,U=L+H;R<U;R+=3)p(t.getX(R+0),t.getX(R+1),t.getX(R+2))}const y=new C,x=new C,D=new C,E=new C;function T(P){D.fromBufferAttribute(i,P),E.copy(D);const S=a[P];y.copy(S),y.sub(D.multiplyScalar(D.dot(S))).normalize(),x.crossVectors(E,S);const L=x.dot(l[P])<0?-1:1;o.setXYZW(P,y.x,y.y,y.z,L)}for(let P=0,S=v.length;P<S;++P){const M=v[P],L=M.start,H=M.count;for(let R=L,U=L+H;R<U;R+=3)T(t.getX(R+0)),T(t.getX(R+1)),T(t.getX(R+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new je(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);const i=new C,r=new C,o=new C,a=new C,l=new C,c=new C,h=new C,u=new C;if(t)for(let d=0,f=t.count;d<f;d+=3){const g=t.getX(d+0),_=t.getX(d+1),m=t.getX(d+2);i.fromBufferAttribute(e,g),r.fromBufferAttribute(e,_),o.fromBufferAttribute(e,m),h.subVectors(o,r),u.subVectors(i,r),h.cross(u),a.fromBufferAttribute(n,g),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,m),a.add(h),l.add(h),c.add(h),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)i.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),o.fromBufferAttribute(e,d+2),h.subVectors(o,r),u.subVectors(i,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Te.fromBufferAttribute(t,e),Te.normalize(),t.setXYZ(e,Te.x,Te.y,Te.z)}toNonIndexed(){function t(a,l){const c=a.array,h=a.itemSize,u=a.normalized,d=new c.constructor(l.length*h);let f=0,g=0;for(let _=0,m=l.length;_<m;_++){a.isInterleavedBufferAttribute?f=l[_]*a.data.stride+a.offset:f=l[_]*h;for(let p=0;p<h;p++)d[g++]=c[f++]}return new je(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new be,n=this.index.array,i=this.attributes;for(const a in i){const l=i[a],c=t(l,n);e.setAttribute(a,c)}const r=this.morphAttributes;for(const a in r){const l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){const d=c[h],f=t(d,n);l.push(f)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,l=o.length;a<l;a++){const c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const i={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){const f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(i[l]=h,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const i=t.attributes;for(const c in i){const h=i[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let c=0,h=o.length;c<h;c++){const u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Ll=new se,hi=new $u,er=new ks,Dl=new C,nr=new C,ir=new C,sr=new C,po=new C,rr=new C,Il=new C,or=new C;class Tt extends Se{constructor(t=new be,e=new Ce){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){const a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){const n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(i,t);const a=this.morphTargetInfluences;if(r&&a){rr.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=a[l],u=r[l];h!==0&&(po.fromBufferAttribute(u,t),o?rr.addScaledVector(po,h):rr.addScaledVector(po.sub(e),h))}e.add(rr)}return e}raycast(t,e){const n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),er.copy(n.boundingSphere),er.applyMatrix4(r),hi.copy(t.ray).recast(t.near),!(er.containsPoint(hi.origin)===!1&&(hi.intersectSphere(er,Dl)===null||hi.origin.distanceToSquared(Dl)>(t.far-t.near)**2))&&(Ll.copy(r).invert(),hi.copy(t.ray).applyMatrix4(Ll),!(n.boundingBox!==null&&hi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,hi)))}_computeIntersections(t,e,n){let i;const r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,_=d.length;g<_;g++){const m=d[g],p=o[m.materialIndex],v=Math.max(m.start,f.start),y=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let x=v,D=y;x<D;x+=3){const E=a.getX(x),T=a.getX(x+1),P=a.getX(x+2);i=ar(this,p,t,n,c,h,u,E,T,P),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{const g=Math.max(0,f.start),_=Math.min(a.count,f.start+f.count);for(let m=g,p=_;m<p;m+=3){const v=a.getX(m),y=a.getX(m+1),x=a.getX(m+2);i=ar(this,o,t,n,c,h,u,v,y,x),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(o))for(let g=0,_=d.length;g<_;g++){const m=d[g],p=o[m.materialIndex],v=Math.max(m.start,f.start),y=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let x=v,D=y;x<D;x+=3){const E=x,T=x+1,P=x+2;i=ar(this,p,t,n,c,h,u,E,T,P),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{const g=Math.max(0,f.start),_=Math.min(l.count,f.start+f.count);for(let m=g,p=_;m<p;m+=3){const v=m,y=m+1,x=m+2;i=ar(this,o,t,n,c,h,u,v,y,x),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}}}function id(s,t,e,n,i,r,o,a){let l;if(t.side===ke?l=n.intersectTriangle(o,r,i,!0,a):l=n.intersectTriangle(i,r,o,t.side===si,a),l===null)return null;or.copy(a),or.applyMatrix4(s.matrixWorld);const c=e.ray.origin.distanceTo(or);return c<e.near||c>e.far?null:{distance:c,point:or.clone(),object:s}}function ar(s,t,e,n,i,r,o,a,l,c){s.getVertexPosition(a,nr),s.getVertexPosition(l,ir),s.getVertexPosition(c,sr);const h=id(s,t,e,n,nr,ir,sr,Il);if(h){const u=new C;on.getBarycoord(Il,nr,ir,sr,u),i&&(h.uv=on.getInterpolatedAttribute(i,a,l,c,u,new ct)),r&&(h.uv1=on.getInterpolatedAttribute(r,a,l,c,u,new ct)),o&&(h.normal=on.getInterpolatedAttribute(o,a,l,c,u,new C),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const d={a,b:l,c,normal:new C,materialIndex:0};on.getNormal(nr,ir,sr,d.normal),h.face=d,h.barycoord=u}return h}class _n extends be{constructor(t=1,e=1,n=1,i=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:o};const a=this;i=Math.floor(i),r=Math.floor(r),o=Math.floor(o);const l=[],c=[],h=[],u=[];let d=0,f=0;g("z","y","x",-1,-1,n,e,t,o,r,0),g("z","y","x",1,-1,n,e,-t,o,r,1),g("x","z","y",1,1,t,n,e,i,o,2),g("x","z","y",1,-1,t,n,-e,i,o,3),g("x","y","z",1,-1,t,e,n,i,r,4),g("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new Xt(c,3)),this.setAttribute("normal",new Xt(h,3)),this.setAttribute("uv",new Xt(u,2));function g(_,m,p,v,y,x,D,E,T,P,S){const M=x/T,L=D/P,H=x/2,R=D/2,U=E/2,I=T+1,z=P+1;let k=0,G=0;const Q=new C;for(let et=0;et<z;et++){const rt=et*L-R;for(let vt=0;vt<I;vt++){const zt=vt*M-H;Q[_]=zt*v,Q[m]=rt*y,Q[p]=U,c.push(Q.x,Q.y,Q.z),Q[_]=0,Q[m]=0,Q[p]=E>0?1:-1,h.push(Q.x,Q.y,Q.z),u.push(vt/T),u.push(1-et/P),k+=1}}for(let et=0;et<P;et++)for(let rt=0;rt<T;rt++){const vt=d+rt+I*et,zt=d+rt+I*(et+1),$=d+(rt+1)+I*(et+1),tt=d+(rt+1)+I*et;l.push(vt,zt,tt),l.push(zt,$,tt),G+=6}a.addGroup(f,G,S),f+=G,d+=k}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new _n(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function as(s){const t={};for(const e in s){t[e]={};for(const n in s[e]){const i=s[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function Fe(s){const t={};for(let e=0;e<s.length;e++){const n=as(s[e]);for(const i in n)t[i]=n[i]}return t}function sd(s){const t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function vh(s){const t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Jt.workingColorSpace}const rd={clone:as,merge:Fe};var od=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,ad=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class ri extends hs{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=od,this.fragmentShader=ad,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=as(t.uniforms),this.uniformsGroups=sd(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const i in this.uniforms){const o=this.uniforms[i].value;o&&o.isTexture?e.uniforms[i]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[i]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[i]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[i]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[i]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[i]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[i]={type:"m4",value:o.toArray()}:e.uniforms[i]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class xh extends Se{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new se,this.projectionMatrix=new se,this.projectionMatrixInverse=new se,this.coordinateSystem=Fn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const qn=new C,Ul=new ct,Nl=new ct;class rn extends xh{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=wa*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(qr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return wa*2*Math.atan(Math.tan(qr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){qn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(qn.x,qn.y).multiplyScalar(-t/qn.z),qn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(qn.x,qn.y).multiplyScalar(-t/qn.z)}getViewSize(t,e){return this.getViewBounds(t,Ul,Nl),e.subVectors(Nl,Ul)}setViewOffset(t,e,n,i,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(qr*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i;const o=this.view;if(this.view!==null&&this.view.enabled){const l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*i/l,e-=o.offsetY*n/c,i*=o.width/l,n*=o.height/c}const a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const Bi=-90,ki=1;class ld extends Se{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new rn(Bi,ki,t,e);i.layers=this.layers,this.add(i);const r=new rn(Bi,ki,t,e);r.layers=this.layers,this.add(r);const o=new rn(Bi,ki,t,e);o.layers=this.layers,this.add(o);const a=new rn(Bi,ki,t,e);a.layers=this.layers,this.add(a);const l=new rn(Bi,ki,t,e);l.layers=this.layers,this.add(l);const c=new rn(Bi,ki,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,i,r,o,a,l]=e;for(const c of e)this.remove(c);if(t===Fn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Pr)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,i),t.render(e,r),t.setRenderTarget(n,1,i),t.render(e,o),t.setRenderTarget(n,2,i),t.render(e,a),t.setRenderTarget(n,3,i),t.render(e,l),t.setRenderTarget(n,4,i),t.render(e,c),n.texture.generateMipmaps=_,t.setRenderTarget(n,5,i),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class Mh extends Ne{constructor(t,e,n,i,r,o,a,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:is,super(t,e,n,i,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class cd extends Ei{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new Mh(i,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:bn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new _n(5,5,5),r=new ri({name:"CubemapFromEquirect",uniforms:as(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:ke,blending:ti});r.uniforms.tEquirect.value=e;const o=new Tt(i,r),a=e.minFilter;return e.minFilter===Mi&&(e.minFilter=bn),new ld(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,n,i){const r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,i);t.setRenderTarget(r)}}const mo=new C,hd=new C,ud=new kt;class mi{constructor(t=new C(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const i=mo.subVectors(n,e).cross(hd.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(mo),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||ud.getNormalMatrix(t),i=this.coplanarPoint(mo).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const ui=new ks,lr=new C;class Ba{constructor(t=new mi,e=new mi,n=new mi,i=new mi,r=new mi,o=new mi){this.planes=[t,e,n,i,r,o]}set(t,e,n,i,r,o){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(i),a[4].copy(r),a[5].copy(o),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Fn){const n=this.planes,i=t.elements,r=i[0],o=i[1],a=i[2],l=i[3],c=i[4],h=i[5],u=i[6],d=i[7],f=i[8],g=i[9],_=i[10],m=i[11],p=i[12],v=i[13],y=i[14],x=i[15];if(n[0].setComponents(l-r,d-c,m-f,x-p).normalize(),n[1].setComponents(l+r,d+c,m+f,x+p).normalize(),n[2].setComponents(l+o,d+h,m+g,x+v).normalize(),n[3].setComponents(l-o,d-h,m-g,x-v).normalize(),n[4].setComponents(l-a,d-u,m-_,x-y).normalize(),e===Fn)n[5].setComponents(l+a,d+u,m+_,x+y).normalize();else if(e===Pr)n[5].setComponents(a,u,_,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),ui.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),ui.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(ui)}intersectsSprite(t){return ui.center.set(0,0,0),ui.radius=.7071067811865476,ui.applyMatrix4(t.matrixWorld),this.intersectsSphere(ui)}intersectsSphere(t){const e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const i=e[n];if(lr.x=i.normal.x>0?t.max.x:t.min.x,lr.y=i.normal.y>0?t.max.y:t.min.y,lr.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(lr)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function yh(){let s=null,t=!1,e=null,n=null;function i(r,o){e(r,o),n=s.requestAnimationFrame(i)}return{start:function(){t!==!0&&e!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function dd(s){const t=new WeakMap;function e(a,l){const c=a.array,h=a.usage,u=c.byteLength,d=s.createBuffer();s.bindBuffer(l,d),s.bufferData(l,c,h),a.onUploadCallback();let f;if(c instanceof Float32Array)f=s.FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?f=s.HALF_FLOAT:f=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=s.SHORT;else if(c instanceof Uint32Array)f=s.UNSIGNED_INT;else if(c instanceof Int32Array)f=s.INT;else if(c instanceof Int8Array)f=s.BYTE;else if(c instanceof Uint8Array)f=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,l,c){const h=l.array,u=l.updateRanges;if(s.bindBuffer(c,a),u.length===0)s.bufferSubData(c,0,h);else{u.sort((f,g)=>f.start-g.start);let d=0;for(let f=1;f<u.length;f++){const g=u[d],_=u[f];_.start<=g.start+g.count+1?g.count=Math.max(g.count,_.start+_.count-g.start):(++d,u[d]=_)}u.length=d+1;for(let f=0,g=u.length;f<g;f++){const _=u[f];s.bufferSubData(c,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);const l=t.get(a);l&&(s.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:i,remove:r,update:o}}class yi extends be{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};const r=t/2,o=e/2,a=Math.floor(n),l=Math.floor(i),c=a+1,h=l+1,u=t/a,d=e/l,f=[],g=[],_=[],m=[];for(let p=0;p<h;p++){const v=p*d-o;for(let y=0;y<c;y++){const x=y*u-r;g.push(x,-v,0),_.push(0,0,1),m.push(y/a),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let v=0;v<a;v++){const y=v+c*p,x=v+c*(p+1),D=v+1+c*(p+1),E=v+1+c*p;f.push(y,x,E),f.push(x,D,E)}this.setIndex(f),this.setAttribute("position",new Xt(g,3)),this.setAttribute("normal",new Xt(_,3)),this.setAttribute("uv",new Xt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new yi(t.width,t.height,t.widthSegments,t.heightSegments)}}var fd=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,pd=`#ifdef USE_ALPHAHASH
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
#endif`,md=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,gd=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,_d=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,vd=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,xd=`#ifdef USE_AOMAP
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
#endif`,Md=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,yd=`#ifdef USE_BATCHING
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
#endif`,Sd=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,bd=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,wd=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Ed=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Td=`#ifdef USE_IRIDESCENCE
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
#endif`,Ad=`#ifdef USE_BUMPMAP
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
#endif`,Cd=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Rd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Pd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Ld=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Dd=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Id=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Ud=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Nd=`#if defined( USE_COLOR_ALPHA )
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
#endif`,zd=`#define PI 3.141592653589793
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
} // validated`,Fd=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Od=`vec3 transformedNormal = objectNormal;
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
#endif`,Bd=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,kd=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Hd=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Vd=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Gd="gl_FragColor = linearToOutputTexel( gl_FragColor );",Wd=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Xd=`#ifdef USE_ENVMAP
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
#endif`,Yd=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,qd=`#ifdef USE_ENVMAP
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
#endif`,$d=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Zd=`#ifdef USE_ENVMAP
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
#endif`,Kd=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Jd=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,jd=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Qd=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,tf=`#ifdef USE_GRADIENTMAP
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
}`,ef=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,nf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,sf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,rf=`uniform bool receiveShadow;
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
#endif`,of=`#ifdef USE_ENVMAP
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
#endif`,af=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,cf=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,hf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,uf=`PhysicalMaterial material;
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
#endif`,df=`struct PhysicalMaterial {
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
}`,ff=`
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
#endif`,pf=`#if defined( RE_IndirectDiffuse )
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
#endif`,mf=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,gf=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,_f=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,vf=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,xf=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Mf=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,yf=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Sf=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,bf=`#if defined( USE_POINTS_UV )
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
#endif`,wf=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Ef=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Tf=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Af=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Cf=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Rf=`#ifdef USE_MORPHTARGETS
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
#endif`,Pf=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Lf=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Df=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,If=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Uf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Nf=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,zf=`#ifdef USE_NORMALMAP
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
#endif`,Ff=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Of=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Bf=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,kf=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Hf=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Vf=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Gf=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Wf=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Xf=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Yf=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,qf=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,$f=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Zf=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Kf=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Jf=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,jf=`float getShadowMask() {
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
}`,Qf=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,tp=`#ifdef USE_SKINNING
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
#endif`,ep=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,np=`#ifdef USE_SKINNING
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
#endif`,ip=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,sp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,rp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,op=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,ap=`#ifdef USE_TRANSMISSION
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
#endif`,lp=`#ifdef USE_TRANSMISSION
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
#endif`,cp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,hp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,up=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,dp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const fp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,pp=`uniform sampler2D t2D;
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
}`,mp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,gp=`#ifdef ENVMAP_TYPE_CUBE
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
}`,_p=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,vp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,xp=`#include <common>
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
}`,Mp=`#if DEPTH_PACKING == 3200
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
}`,yp=`#define DISTANCE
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
}`,Sp=`#define DISTANCE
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
}`,bp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,wp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ep=`uniform float scale;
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
}`,Tp=`uniform vec3 diffuse;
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
}`,Ap=`#include <common>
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
}`,Cp=`uniform vec3 diffuse;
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
}`,Rp=`#define LAMBERT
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
}`,Pp=`#define LAMBERT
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
}`,Lp=`#define MATCAP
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
}`,Dp=`#define MATCAP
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
}`,Ip=`#define NORMAL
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
}`,Up=`#define NORMAL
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
}`,Np=`#define PHONG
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
}`,zp=`#define PHONG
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
}`,Fp=`#define STANDARD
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
}`,Op=`#define STANDARD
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
}`,Bp=`#define TOON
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
}`,kp=`#define TOON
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
}`,Hp=`uniform float size;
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
}`,Vp=`uniform vec3 diffuse;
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
}`,Gp=`#include <common>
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
}`,Wp=`uniform vec3 color;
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
}`,Xp=`uniform float rotation;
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
}`,Yp=`uniform vec3 diffuse;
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
}`,Wt={alphahash_fragment:fd,alphahash_pars_fragment:pd,alphamap_fragment:md,alphamap_pars_fragment:gd,alphatest_fragment:_d,alphatest_pars_fragment:vd,aomap_fragment:xd,aomap_pars_fragment:Md,batching_pars_vertex:yd,batching_vertex:Sd,begin_vertex:bd,beginnormal_vertex:wd,bsdfs:Ed,iridescence_fragment:Td,bumpmap_pars_fragment:Ad,clipping_planes_fragment:Cd,clipping_planes_pars_fragment:Rd,clipping_planes_pars_vertex:Pd,clipping_planes_vertex:Ld,color_fragment:Dd,color_pars_fragment:Id,color_pars_vertex:Ud,color_vertex:Nd,common:zd,cube_uv_reflection_fragment:Fd,defaultnormal_vertex:Od,displacementmap_pars_vertex:Bd,displacementmap_vertex:kd,emissivemap_fragment:Hd,emissivemap_pars_fragment:Vd,colorspace_fragment:Gd,colorspace_pars_fragment:Wd,envmap_fragment:Xd,envmap_common_pars_fragment:Yd,envmap_pars_fragment:qd,envmap_pars_vertex:$d,envmap_physical_pars_fragment:of,envmap_vertex:Zd,fog_vertex:Kd,fog_pars_vertex:Jd,fog_fragment:jd,fog_pars_fragment:Qd,gradientmap_pars_fragment:tf,lightmap_pars_fragment:ef,lights_lambert_fragment:nf,lights_lambert_pars_fragment:sf,lights_pars_begin:rf,lights_toon_fragment:af,lights_toon_pars_fragment:lf,lights_phong_fragment:cf,lights_phong_pars_fragment:hf,lights_physical_fragment:uf,lights_physical_pars_fragment:df,lights_fragment_begin:ff,lights_fragment_maps:pf,lights_fragment_end:mf,logdepthbuf_fragment:gf,logdepthbuf_pars_fragment:_f,logdepthbuf_pars_vertex:vf,logdepthbuf_vertex:xf,map_fragment:Mf,map_pars_fragment:yf,map_particle_fragment:Sf,map_particle_pars_fragment:bf,metalnessmap_fragment:wf,metalnessmap_pars_fragment:Ef,morphinstance_vertex:Tf,morphcolor_vertex:Af,morphnormal_vertex:Cf,morphtarget_pars_vertex:Rf,morphtarget_vertex:Pf,normal_fragment_begin:Lf,normal_fragment_maps:Df,normal_pars_fragment:If,normal_pars_vertex:Uf,normal_vertex:Nf,normalmap_pars_fragment:zf,clearcoat_normal_fragment_begin:Ff,clearcoat_normal_fragment_maps:Of,clearcoat_pars_fragment:Bf,iridescence_pars_fragment:kf,opaque_fragment:Hf,packing:Vf,premultiplied_alpha_fragment:Gf,project_vertex:Wf,dithering_fragment:Xf,dithering_pars_fragment:Yf,roughnessmap_fragment:qf,roughnessmap_pars_fragment:$f,shadowmap_pars_fragment:Zf,shadowmap_pars_vertex:Kf,shadowmap_vertex:Jf,shadowmask_pars_fragment:jf,skinbase_vertex:Qf,skinning_pars_vertex:tp,skinning_vertex:ep,skinnormal_vertex:np,specularmap_fragment:ip,specularmap_pars_fragment:sp,tonemapping_fragment:rp,tonemapping_pars_fragment:op,transmission_fragment:ap,transmission_pars_fragment:lp,uv_pars_fragment:cp,uv_pars_vertex:hp,uv_vertex:up,worldpos_vertex:dp,background_vert:fp,background_frag:pp,backgroundCube_vert:mp,backgroundCube_frag:gp,cube_vert:_p,cube_frag:vp,depth_vert:xp,depth_frag:Mp,distanceRGBA_vert:yp,distanceRGBA_frag:Sp,equirect_vert:bp,equirect_frag:wp,linedashed_vert:Ep,linedashed_frag:Tp,meshbasic_vert:Ap,meshbasic_frag:Cp,meshlambert_vert:Rp,meshlambert_frag:Pp,meshmatcap_vert:Lp,meshmatcap_frag:Dp,meshnormal_vert:Ip,meshnormal_frag:Up,meshphong_vert:Np,meshphong_frag:zp,meshphysical_vert:Fp,meshphysical_frag:Op,meshtoon_vert:Bp,meshtoon_frag:kp,points_vert:Hp,points_frag:Vp,shadow_vert:Gp,shadow_frag:Wp,sprite_vert:Xp,sprite_frag:Yp},ot={common:{diffuse:{value:new Et(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new kt},alphaMap:{value:null},alphaMapTransform:{value:new kt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new kt}},envmap:{envMap:{value:null},envMapRotation:{value:new kt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new kt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new kt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new kt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new kt},normalScale:{value:new ct(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new kt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new kt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new kt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new kt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Et(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Et(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new kt},alphaTest:{value:0},uvTransform:{value:new kt}},sprite:{diffuse:{value:new Et(16777215)},opacity:{value:1},center:{value:new ct(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new kt},alphaMap:{value:null},alphaMapTransform:{value:new kt},alphaTest:{value:0}}},Mn={basic:{uniforms:Fe([ot.common,ot.specularmap,ot.envmap,ot.aomap,ot.lightmap,ot.fog]),vertexShader:Wt.meshbasic_vert,fragmentShader:Wt.meshbasic_frag},lambert:{uniforms:Fe([ot.common,ot.specularmap,ot.envmap,ot.aomap,ot.lightmap,ot.emissivemap,ot.bumpmap,ot.normalmap,ot.displacementmap,ot.fog,ot.lights,{emissive:{value:new Et(0)}}]),vertexShader:Wt.meshlambert_vert,fragmentShader:Wt.meshlambert_frag},phong:{uniforms:Fe([ot.common,ot.specularmap,ot.envmap,ot.aomap,ot.lightmap,ot.emissivemap,ot.bumpmap,ot.normalmap,ot.displacementmap,ot.fog,ot.lights,{emissive:{value:new Et(0)},specular:{value:new Et(1118481)},shininess:{value:30}}]),vertexShader:Wt.meshphong_vert,fragmentShader:Wt.meshphong_frag},standard:{uniforms:Fe([ot.common,ot.envmap,ot.aomap,ot.lightmap,ot.emissivemap,ot.bumpmap,ot.normalmap,ot.displacementmap,ot.roughnessmap,ot.metalnessmap,ot.fog,ot.lights,{emissive:{value:new Et(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Wt.meshphysical_vert,fragmentShader:Wt.meshphysical_frag},toon:{uniforms:Fe([ot.common,ot.aomap,ot.lightmap,ot.emissivemap,ot.bumpmap,ot.normalmap,ot.displacementmap,ot.gradientmap,ot.fog,ot.lights,{emissive:{value:new Et(0)}}]),vertexShader:Wt.meshtoon_vert,fragmentShader:Wt.meshtoon_frag},matcap:{uniforms:Fe([ot.common,ot.bumpmap,ot.normalmap,ot.displacementmap,ot.fog,{matcap:{value:null}}]),vertexShader:Wt.meshmatcap_vert,fragmentShader:Wt.meshmatcap_frag},points:{uniforms:Fe([ot.points,ot.fog]),vertexShader:Wt.points_vert,fragmentShader:Wt.points_frag},dashed:{uniforms:Fe([ot.common,ot.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Wt.linedashed_vert,fragmentShader:Wt.linedashed_frag},depth:{uniforms:Fe([ot.common,ot.displacementmap]),vertexShader:Wt.depth_vert,fragmentShader:Wt.depth_frag},normal:{uniforms:Fe([ot.common,ot.bumpmap,ot.normalmap,ot.displacementmap,{opacity:{value:1}}]),vertexShader:Wt.meshnormal_vert,fragmentShader:Wt.meshnormal_frag},sprite:{uniforms:Fe([ot.sprite,ot.fog]),vertexShader:Wt.sprite_vert,fragmentShader:Wt.sprite_frag},background:{uniforms:{uvTransform:{value:new kt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Wt.background_vert,fragmentShader:Wt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new kt}},vertexShader:Wt.backgroundCube_vert,fragmentShader:Wt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Wt.cube_vert,fragmentShader:Wt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Wt.equirect_vert,fragmentShader:Wt.equirect_frag},distanceRGBA:{uniforms:Fe([ot.common,ot.displacementmap,{referencePosition:{value:new C},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Wt.distanceRGBA_vert,fragmentShader:Wt.distanceRGBA_frag},shadow:{uniforms:Fe([ot.lights,ot.fog,{color:{value:new Et(0)},opacity:{value:1}}]),vertexShader:Wt.shadow_vert,fragmentShader:Wt.shadow_frag}};Mn.physical={uniforms:Fe([Mn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new kt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new kt},clearcoatNormalScale:{value:new ct(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new kt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new kt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new kt},sheen:{value:0},sheenColor:{value:new Et(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new kt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new kt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new kt},transmissionSamplerSize:{value:new ct},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new kt},attenuationDistance:{value:0},attenuationColor:{value:new Et(0)},specularColor:{value:new Et(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new kt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new kt},anisotropyVector:{value:new ct},anisotropyMap:{value:null},anisotropyMapTransform:{value:new kt}}]),vertexShader:Wt.meshphysical_vert,fragmentShader:Wt.meshphysical_frag};const cr={r:0,b:0,g:0},di=new He,qp=new se;function $p(s,t,e,n,i,r,o){const a=new Et(0);let l=r===!0?0:1,c,h,u=null,d=0,f=null;function g(v){let y=v.isScene===!0?v.background:null;return y&&y.isTexture&&(y=(v.backgroundBlurriness>0?e:t).get(y)),y}function _(v){let y=!1;const x=g(v);x===null?p(a,l):x&&x.isColor&&(p(x,1),y=!0);const D=s.xr.getEnvironmentBlendMode();D==="additive"?n.buffers.color.setClear(0,0,0,1,o):D==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(s.autoClear||y)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function m(v,y){const x=g(y);x&&(x.isCubeTexture||x.mapping===Hr)?(h===void 0&&(h=new Tt(new _n(1,1,1),new ri({name:"BackgroundCubeMaterial",uniforms:as(Mn.backgroundCube.uniforms),vertexShader:Mn.backgroundCube.vertexShader,fragmentShader:Mn.backgroundCube.fragmentShader,side:ke,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(D,E,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),di.copy(y.backgroundRotation),di.x*=-1,di.y*=-1,di.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(di.y*=-1,di.z*=-1),h.material.uniforms.envMap.value=x,h.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(qp.makeRotationFromEuler(di)),h.material.toneMapped=Jt.getTransfer(x.colorSpace)!==re,(u!==x||d!==x.version||f!==s.toneMapping)&&(h.material.needsUpdate=!0,u=x,d=x.version,f=s.toneMapping),h.layers.enableAll(),v.unshift(h,h.geometry,h.material,0,0,null)):x&&x.isTexture&&(c===void 0&&(c=new Tt(new yi(2,2),new ri({name:"BackgroundMaterial",uniforms:as(Mn.background.uniforms),vertexShader:Mn.background.vertexShader,fragmentShader:Mn.background.fragmentShader,side:si,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=x,c.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,c.material.toneMapped=Jt.getTransfer(x.colorSpace)!==re,x.matrixAutoUpdate===!0&&x.updateMatrix(),c.material.uniforms.uvTransform.value.copy(x.matrix),(u!==x||d!==x.version||f!==s.toneMapping)&&(c.material.needsUpdate=!0,u=x,d=x.version,f=s.toneMapping),c.layers.enableAll(),v.unshift(c,c.geometry,c.material,0,0,null))}function p(v,y){v.getRGB(cr,vh(s)),n.buffers.color.setClear(cr.r,cr.g,cr.b,y,o)}return{getClearColor:function(){return a},setClearColor:function(v,y=1){a.set(v),l=y,p(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(v){l=v,p(a,l)},render:_,addToRenderList:m}}function Zp(s,t){const e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=d(null);let r=i,o=!1;function a(M,L,H,R,U){let I=!1;const z=u(R,H,L);r!==z&&(r=z,c(r.object)),I=f(M,R,H,U),I&&g(M,R,H,U),U!==null&&t.update(U,s.ELEMENT_ARRAY_BUFFER),(I||o)&&(o=!1,x(M,L,H,R),U!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(U).buffer))}function l(){return s.createVertexArray()}function c(M){return s.bindVertexArray(M)}function h(M){return s.deleteVertexArray(M)}function u(M,L,H){const R=H.wireframe===!0;let U=n[M.id];U===void 0&&(U={},n[M.id]=U);let I=U[L.id];I===void 0&&(I={},U[L.id]=I);let z=I[R];return z===void 0&&(z=d(l()),I[R]=z),z}function d(M){const L=[],H=[],R=[];for(let U=0;U<e;U++)L[U]=0,H[U]=0,R[U]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:H,attributeDivisors:R,object:M,attributes:{},index:null}}function f(M,L,H,R){const U=r.attributes,I=L.attributes;let z=0;const k=H.getAttributes();for(const G in k)if(k[G].location>=0){const et=U[G];let rt=I[G];if(rt===void 0&&(G==="instanceMatrix"&&M.instanceMatrix&&(rt=M.instanceMatrix),G==="instanceColor"&&M.instanceColor&&(rt=M.instanceColor)),et===void 0||et.attribute!==rt||rt&&et.data!==rt.data)return!0;z++}return r.attributesNum!==z||r.index!==R}function g(M,L,H,R){const U={},I=L.attributes;let z=0;const k=H.getAttributes();for(const G in k)if(k[G].location>=0){let et=I[G];et===void 0&&(G==="instanceMatrix"&&M.instanceMatrix&&(et=M.instanceMatrix),G==="instanceColor"&&M.instanceColor&&(et=M.instanceColor));const rt={};rt.attribute=et,et&&et.data&&(rt.data=et.data),U[G]=rt,z++}r.attributes=U,r.attributesNum=z,r.index=R}function _(){const M=r.newAttributes;for(let L=0,H=M.length;L<H;L++)M[L]=0}function m(M){p(M,0)}function p(M,L){const H=r.newAttributes,R=r.enabledAttributes,U=r.attributeDivisors;H[M]=1,R[M]===0&&(s.enableVertexAttribArray(M),R[M]=1),U[M]!==L&&(s.vertexAttribDivisor(M,L),U[M]=L)}function v(){const M=r.newAttributes,L=r.enabledAttributes;for(let H=0,R=L.length;H<R;H++)L[H]!==M[H]&&(s.disableVertexAttribArray(H),L[H]=0)}function y(M,L,H,R,U,I,z){z===!0?s.vertexAttribIPointer(M,L,H,U,I):s.vertexAttribPointer(M,L,H,R,U,I)}function x(M,L,H,R){_();const U=R.attributes,I=H.getAttributes(),z=L.defaultAttributeValues;for(const k in I){const G=I[k];if(G.location>=0){let Q=U[k];if(Q===void 0&&(k==="instanceMatrix"&&M.instanceMatrix&&(Q=M.instanceMatrix),k==="instanceColor"&&M.instanceColor&&(Q=M.instanceColor)),Q!==void 0){const et=Q.normalized,rt=Q.itemSize,vt=t.get(Q);if(vt===void 0)continue;const zt=vt.buffer,$=vt.type,tt=vt.bytesPerElement,gt=$===s.INT||$===s.UNSIGNED_INT||Q.gpuType===Da;if(Q.isInterleavedBufferAttribute){const st=Q.data,Pt=st.stride,Ft=Q.offset;if(st.isInstancedInterleavedBuffer){for(let Bt=0;Bt<G.locationSize;Bt++)p(G.location+Bt,st.meshPerAttribute);M.isInstancedMesh!==!0&&R._maxInstanceCount===void 0&&(R._maxInstanceCount=st.meshPerAttribute*st.count)}else for(let Bt=0;Bt<G.locationSize;Bt++)m(G.location+Bt);s.bindBuffer(s.ARRAY_BUFFER,zt);for(let Bt=0;Bt<G.locationSize;Bt++)y(G.location+Bt,rt/G.locationSize,$,et,Pt*tt,(Ft+rt/G.locationSize*Bt)*tt,gt)}else{if(Q.isInstancedBufferAttribute){for(let st=0;st<G.locationSize;st++)p(G.location+st,Q.meshPerAttribute);M.isInstancedMesh!==!0&&R._maxInstanceCount===void 0&&(R._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let st=0;st<G.locationSize;st++)m(G.location+st);s.bindBuffer(s.ARRAY_BUFFER,zt);for(let st=0;st<G.locationSize;st++)y(G.location+st,rt/G.locationSize,$,et,rt*tt,rt/G.locationSize*st*tt,gt)}}else if(z!==void 0){const et=z[k];if(et!==void 0)switch(et.length){case 2:s.vertexAttrib2fv(G.location,et);break;case 3:s.vertexAttrib3fv(G.location,et);break;case 4:s.vertexAttrib4fv(G.location,et);break;default:s.vertexAttrib1fv(G.location,et)}}}}v()}function D(){P();for(const M in n){const L=n[M];for(const H in L){const R=L[H];for(const U in R)h(R[U].object),delete R[U];delete L[H]}delete n[M]}}function E(M){if(n[M.id]===void 0)return;const L=n[M.id];for(const H in L){const R=L[H];for(const U in R)h(R[U].object),delete R[U];delete L[H]}delete n[M.id]}function T(M){for(const L in n){const H=n[L];if(H[M.id]===void 0)continue;const R=H[M.id];for(const U in R)h(R[U].object),delete R[U];delete H[M.id]}}function P(){S(),o=!0,r!==i&&(r=i,c(r.object))}function S(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:a,reset:P,resetDefaultState:S,dispose:D,releaseStatesOfGeometry:E,releaseStatesOfProgram:T,initAttributes:_,enableAttribute:m,disableUnusedAttributes:v}}function Kp(s,t,e){let n;function i(c){n=c}function r(c,h){s.drawArrays(n,c,h),e.update(h,n,1)}function o(c,h,u){u!==0&&(s.drawArraysInstanced(n,c,h,u),e.update(h,n,u))}function a(c,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let f=0;for(let g=0;g<u;g++)f+=h[g];e.update(f,n,1)}function l(c,h,u,d){if(u===0)return;const f=t.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<c.length;g++)o(c[g],h[g],d[g]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,h,0,d,0,u);let g=0;for(let _=0;_<u;_++)g+=h[_]*d[_];e.update(g,n,1)}}this.setMode=i,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function Jp(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const T=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(T){return!(T!==pn&&n.convert(T)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(T){const P=T===Bs&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(T!==Bn&&n.convert(T)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==wn&&!P)}function l(T){if(T==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=e.logarithmicDepthBuffer===!0,d=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),g=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=s.getParameter(s.MAX_TEXTURE_SIZE),m=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),p=s.getParameter(s.MAX_VERTEX_ATTRIBS),v=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),y=s.getParameter(s.MAX_VARYING_VECTORS),x=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),D=g>0,E=s.getParameter(s.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:d,maxTextures:f,maxVertexTextures:g,maxTextureSize:_,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:x,vertexTextures:D,maxSamples:E}}function jp(s){const t=this;let e=null,n=0,i=!1,r=!1;const o=new mi,a=new kt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const f=u.length!==0||d||n!==0||i;return i=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){const g=u.clippingPlanes,_=u.clipIntersection,m=u.clipShadows,p=s.get(u);if(!i||g===null||g.length===0||r&&!m)r?h(null):c();else{const v=r?0:n,y=v*4;let x=p.clippingState||null;l.value=x,x=h(g,d,y,f);for(let D=0;D!==y;++D)x[D]=e[D];p.clippingState=x,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,f,g){const _=u!==null?u.length:0;let m=null;if(_!==0){if(m=l.value,g!==!0||m===null){const p=f+_*4,v=d.matrixWorldInverse;a.getNormalMatrix(v),(m===null||m.length<p)&&(m=new Float32Array(p));for(let y=0,x=f;y!==_;++y,x+=4)o.copy(u[y]).applyMatrix4(v,a),o.normal.toArray(m,x),m[x+3]=o.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,m}}function Qp(s){let t=new WeakMap;function e(o,a){return a===qo?o.mapping=is:a===$o&&(o.mapping=ss),o}function n(o){if(o&&o.isTexture){const a=o.mapping;if(a===qo||a===$o)if(t.has(o)){const l=t.get(o).texture;return e(l,o.mapping)}else{const l=o.image;if(l&&l.height>0){const c=new cd(l.height);return c.fromEquirectangularTexture(s,o),t.set(o,c),o.addEventListener("dispose",i),e(c.texture,o.mapping)}else return null}}return o}function i(o){const a=o.target;a.removeEventListener("dispose",i);const l=t.get(a);l!==void 0&&(t.delete(a),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}class Sh extends xh{constructor(t=-1,e=1,n=1,i=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let r=n-t,o=n+t,a=i+e,l=i-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const Ji=4,zl=[.125,.215,.35,.446,.526,.582],vi=20,go=new Sh,Fl=new Et;let _o=null,vo=0,xo=0,Mo=!1;const gi=(1+Math.sqrt(5))/2,Hi=1/gi,Ol=[new C(-gi,Hi,0),new C(gi,Hi,0),new C(-Hi,0,gi),new C(Hi,0,gi),new C(0,gi,-Hi),new C(0,gi,Hi),new C(-1,1,-1),new C(1,1,-1),new C(-1,1,1),new C(1,1,1)];class Bl{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,i=100){_o=this._renderer.getRenderTarget(),vo=this._renderer.getActiveCubeFace(),xo=this._renderer.getActiveMipmapLevel(),Mo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,i,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Vl(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Hl(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(_o,vo,xo),this._renderer.xr.enabled=Mo,t.scissorTest=!1,hr(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===is||t.mapping===ss?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),_o=this._renderer.getRenderTarget(),vo=this._renderer.getActiveCubeFace(),xo=this._renderer.getActiveMipmapLevel(),Mo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:bn,minFilter:bn,generateMipmaps:!1,type:Bs,format:pn,colorSpace:ls,depthBuffer:!1},i=kl(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=kl(t,e,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=tm(r)),this._blurMaterial=em(r,t,e)}return i}_compileMaterial(t){const e=new Tt(this._lodPlanes[0],t);this._renderer.compile(e,go)}_sceneToCubeUV(t,e,n,i){const a=new rn(90,1,e,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,d=h.toneMapping;h.getClearColor(Fl),h.toneMapping=ei,h.autoClear=!1;const f=new Ce({name:"PMREM.Background",side:ke,depthWrite:!1,depthTest:!1}),g=new Tt(new _n,f);let _=!1;const m=t.background;m?m.isColor&&(f.color.copy(m),t.background=null,_=!0):(f.color.copy(Fl),_=!0);for(let p=0;p<6;p++){const v=p%3;v===0?(a.up.set(0,l[p],0),a.lookAt(c[p],0,0)):v===1?(a.up.set(0,0,l[p]),a.lookAt(0,c[p],0)):(a.up.set(0,l[p],0),a.lookAt(0,0,c[p]));const y=this._cubeSize;hr(i,v*y,p>2?y:0,y,y),h.setRenderTarget(i),_&&h.render(g,a),h.render(t,a)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=d,h.autoClear=u,t.background=m}_textureToCubeUV(t,e){const n=this._renderer,i=t.mapping===is||t.mapping===ss;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=Vl()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Hl());const r=i?this._cubemapMaterial:this._equirectMaterial,o=new Tt(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;const l=this._cubeSize;hr(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(o,go)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const i=this._lodPlanes.length;for(let r=1;r<i;r++){const o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Ol[(i-r-1)%Ol.length];this._blur(t,r-1,r,o,a)}e.autoClear=n}_blur(t,e,n,i,r){const o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,i,"latitudinal",r),this._halfBlur(o,t,n,n,i,"longitudinal",r)}_halfBlur(t,e,n,i,r,o,a){const l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new Tt(this._lodPlanes[i],c),d=c.uniforms,f=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*vi-1),_=r/g,m=isFinite(r)?1+Math.floor(h*_):vi;m>vi&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${vi}`);const p=[];let v=0;for(let T=0;T<vi;++T){const P=T/_,S=Math.exp(-P*P/2);p.push(S),T===0?v+=S:T<m&&(v+=2*S)}for(let T=0;T<p.length;T++)p[T]=p[T]/v;d.envMap.value=t.texture,d.samples.value=m,d.weights.value=p,d.latitudinal.value=o==="latitudinal",a&&(d.poleAxis.value=a);const{_lodMax:y}=this;d.dTheta.value=g,d.mipInt.value=y-n;const x=this._sizeLods[i],D=3*x*(i>y-Ji?i-y+Ji:0),E=4*(this._cubeSize-x);hr(e,D,E,3*x,2*x),l.setRenderTarget(e),l.render(u,go)}}function tm(s){const t=[],e=[],n=[];let i=s;const r=s-Ji+1+zl.length;for(let o=0;o<r;o++){const a=Math.pow(2,i);e.push(a);let l=1/a;o>s-Ji?l=zl[o-s+Ji-1]:o===0&&(l=0),n.push(l);const c=1/(a-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,g=6,_=3,m=2,p=1,v=new Float32Array(_*g*f),y=new Float32Array(m*g*f),x=new Float32Array(p*g*f);for(let E=0;E<f;E++){const T=E%3*2/3-1,P=E>2?0:-1,S=[T,P,0,T+2/3,P,0,T+2/3,P+1,0,T,P,0,T+2/3,P+1,0,T,P+1,0];v.set(S,_*g*E),y.set(d,m*g*E);const M=[E,E,E,E,E,E];x.set(M,p*g*E)}const D=new be;D.setAttribute("position",new je(v,_)),D.setAttribute("uv",new je(y,m)),D.setAttribute("faceIndex",new je(x,p)),t.push(D),i>Ji&&i--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function kl(s,t,e){const n=new Ei(s,t,e);return n.texture.mapping=Hr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function hr(s,t,e,n,i){s.viewport.set(t,e,n,i),s.scissor.set(t,e,n,i)}function em(s,t,e){const n=new Float32Array(vi),i=new C(0,1,0);return new ri({name:"SphericalGaussianBlur",defines:{n:vi,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:ka(),fragmentShader:`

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
		`,blending:ti,depthTest:!1,depthWrite:!1})}function Hl(){return new ri({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:ka(),fragmentShader:`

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
		`,blending:ti,depthTest:!1,depthWrite:!1})}function Vl(){return new ri({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:ka(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ti,depthTest:!1,depthWrite:!1})}function ka(){return`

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
	`}function nm(s){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){const l=a.mapping,c=l===qo||l===$o,h=l===is||l===ss;if(c||h){let u=t.get(a);const d=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==d)return e===null&&(e=new Bl(s)),u=c?e.fromEquirectangular(a,u):e.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),u.texture;if(u!==void 0)return u.texture;{const f=a.image;return c&&f&&f.height>0||h&&f&&i(f)?(e===null&&(e=new Bl(s)),u=c?e.fromEquirectangular(a):e.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),a.addEventListener("dispose",r),u.texture):null}}}return a}function i(a){let l=0;const c=6;for(let h=0;h<c;h++)a[h]!==void 0&&l++;return l===c}function r(a){const l=a.target;l.removeEventListener("dispose",r);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function im(s){const t={};function e(n){if(t[n]!==void 0)return t[n];let i;switch(n){case"WEBGL_depth_texture":i=s.getExtension("WEBGL_depth_texture")||s.getExtension("MOZ_WEBGL_depth_texture")||s.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=s.getExtension("EXT_texture_filter_anisotropic")||s.getExtension("MOZ_EXT_texture_filter_anisotropic")||s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=s.getExtension("WEBGL_compressed_texture_s3tc")||s.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=s.getExtension("WEBGL_compressed_texture_pvrtc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=s.getExtension(n)}return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const i=e(n);return i===null&&Ts("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function sm(s,t,e,n){const i={},r=new WeakMap;function o(u){const d=u.target;d.index!==null&&t.remove(d.index);for(const g in d.attributes)t.remove(d.attributes[g]);for(const g in d.morphAttributes){const _=d.morphAttributes[g];for(let m=0,p=_.length;m<p;m++)t.remove(_[m])}d.removeEventListener("dispose",o),delete i[d.id];const f=r.get(d);f&&(t.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function a(u,d){return i[d.id]===!0||(d.addEventListener("dispose",o),i[d.id]=!0,e.memory.geometries++),d}function l(u){const d=u.attributes;for(const g in d)t.update(d[g],s.ARRAY_BUFFER);const f=u.morphAttributes;for(const g in f){const _=f[g];for(let m=0,p=_.length;m<p;m++)t.update(_[m],s.ARRAY_BUFFER)}}function c(u){const d=[],f=u.index,g=u.attributes.position;let _=0;if(f!==null){const v=f.array;_=f.version;for(let y=0,x=v.length;y<x;y+=3){const D=v[y+0],E=v[y+1],T=v[y+2];d.push(D,E,E,T,T,D)}}else if(g!==void 0){const v=g.array;_=g.version;for(let y=0,x=v.length/3-1;y<x;y+=3){const D=y+0,E=y+1,T=y+2;d.push(D,E,E,T,T,D)}}else return;const m=new(uh(d)?_h:gh)(d,1);m.version=_;const p=r.get(u);p&&t.remove(p),r.set(u,m)}function h(u){const d=r.get(u);if(d){const f=u.index;f!==null&&d.version<f.version&&c(u)}else c(u);return r.get(u)}return{get:a,update:l,getWireframeAttribute:h}}function rm(s,t,e){let n;function i(d){n=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function l(d,f){s.drawElements(n,f,r,d*o),e.update(f,n,1)}function c(d,f,g){g!==0&&(s.drawElementsInstanced(n,f,r,d*o,g),e.update(f,n,g))}function h(d,f,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,d,0,g);let m=0;for(let p=0;p<g;p++)m+=f[p];e.update(m,n,1)}function u(d,f,g,_){if(g===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<d.length;p++)c(d[p]/o,f[p],_[p]);else{m.multiDrawElementsInstancedWEBGL(n,f,0,r,d,0,_,0,g);let p=0;for(let v=0;v<g;v++)p+=f[v]*_[v];e.update(p,n,1)}}this.setMode=i,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function om(s){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case s.TRIANGLES:e.triangles+=a*(r/3);break;case s.LINES:e.lines+=a*(r/2);break;case s.LINE_STRIP:e.lines+=a*(r-1);break;case s.LINE_LOOP:e.lines+=a*r;break;case s.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function am(s,t,e){const n=new WeakMap,i=new _e;function r(o,a,l){const c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0;let d=n.get(a);if(d===void 0||d.count!==u){let M=function(){P.dispose(),n.delete(a),a.removeEventListener("dispose",M)};var f=M;d!==void 0&&d.texture.dispose();const g=a.morphAttributes.position!==void 0,_=a.morphAttributes.normal!==void 0,m=a.morphAttributes.color!==void 0,p=a.morphAttributes.position||[],v=a.morphAttributes.normal||[],y=a.morphAttributes.color||[];let x=0;g===!0&&(x=1),_===!0&&(x=2),m===!0&&(x=3);let D=a.attributes.position.count*x,E=1;D>t.maxTextureSize&&(E=Math.ceil(D/t.maxTextureSize),D=t.maxTextureSize);const T=new Float32Array(D*E*4*u),P=new fh(T,D,E,u);P.type=wn,P.needsUpdate=!0;const S=x*4;for(let L=0;L<u;L++){const H=p[L],R=v[L],U=y[L],I=D*E*4*L;for(let z=0;z<H.count;z++){const k=z*S;g===!0&&(i.fromBufferAttribute(H,z),T[I+k+0]=i.x,T[I+k+1]=i.y,T[I+k+2]=i.z,T[I+k+3]=0),_===!0&&(i.fromBufferAttribute(R,z),T[I+k+4]=i.x,T[I+k+5]=i.y,T[I+k+6]=i.z,T[I+k+7]=0),m===!0&&(i.fromBufferAttribute(U,z),T[I+k+8]=i.x,T[I+k+9]=i.y,T[I+k+10]=i.z,T[I+k+11]=U.itemSize===4?i.w:1)}}d={count:u,texture:P,size:new ct(D,E)},n.set(a,d),a.addEventListener("dispose",M)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",o.morphTexture,e);else{let g=0;for(let m=0;m<c.length;m++)g+=c[m];const _=a.morphTargetsRelative?1:1-g;l.getUniforms().setValue(s,"morphTargetBaseInfluence",_),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",d.size)}return{update:r}}function lm(s,t,e,n){let i=new WeakMap;function r(l){const c=n.render.frame,h=l.geometry,u=t.get(l,h);if(i.get(u)!==c&&(t.update(u),i.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),i.get(l)!==c&&(e.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,s.ARRAY_BUFFER),i.set(l,c))),l.isSkinnedMesh){const d=l.skeleton;i.get(d)!==c&&(d.update(),i.set(d,c))}return u}function o(){i=new WeakMap}function a(l){const c=l.target;c.removeEventListener("dispose",a),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:o}}class bh extends Ne{constructor(t,e,n,i,r,o,a,l,c,h=ts){if(h!==ts&&h!==os)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===ts&&(n=wi),n===void 0&&h===os&&(n=rs),super(null,i,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:Je,this.minFilter=l!==void 0?l:Je,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const wh=new Ne,Gl=new bh(1,1),Eh=new fh,Th=new Yu,Ah=new Mh,Wl=[],Xl=[],Yl=new Float32Array(16),ql=new Float32Array(9),$l=new Float32Array(4);function us(s,t,e){const n=s[0];if(n<=0||n>0)return s;const i=t*e;let r=Wl[i];if(r===void 0&&(r=new Float32Array(i),Wl[i]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,s[o].toArray(r,a)}return r}function we(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function Ee(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function Gr(s,t){let e=Xl[t];e===void 0&&(e=new Int32Array(t),Xl[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function cm(s,t){const e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function hm(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(we(e,t))return;s.uniform2fv(this.addr,t),Ee(e,t)}}function um(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(we(e,t))return;s.uniform3fv(this.addr,t),Ee(e,t)}}function dm(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(we(e,t))return;s.uniform4fv(this.addr,t),Ee(e,t)}}function fm(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(we(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Ee(e,t)}else{if(we(e,n))return;$l.set(n),s.uniformMatrix2fv(this.addr,!1,$l),Ee(e,n)}}function pm(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(we(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Ee(e,t)}else{if(we(e,n))return;ql.set(n),s.uniformMatrix3fv(this.addr,!1,ql),Ee(e,n)}}function mm(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(we(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Ee(e,t)}else{if(we(e,n))return;Yl.set(n),s.uniformMatrix4fv(this.addr,!1,Yl),Ee(e,n)}}function gm(s,t){const e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function _m(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(we(e,t))return;s.uniform2iv(this.addr,t),Ee(e,t)}}function vm(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(we(e,t))return;s.uniform3iv(this.addr,t),Ee(e,t)}}function xm(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(we(e,t))return;s.uniform4iv(this.addr,t),Ee(e,t)}}function Mm(s,t){const e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function ym(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(we(e,t))return;s.uniform2uiv(this.addr,t),Ee(e,t)}}function Sm(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(we(e,t))return;s.uniform3uiv(this.addr,t),Ee(e,t)}}function bm(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(we(e,t))return;s.uniform4uiv(this.addr,t),Ee(e,t)}}function wm(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?(Gl.compareFunction=hh,r=Gl):r=wh,e.setTexture2D(t||r,i)}function Em(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||Th,i)}function Tm(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTextureCube(t||Ah,i)}function Am(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||Eh,i)}function Cm(s){switch(s){case 5126:return cm;case 35664:return hm;case 35665:return um;case 35666:return dm;case 35674:return fm;case 35675:return pm;case 35676:return mm;case 5124:case 35670:return gm;case 35667:case 35671:return _m;case 35668:case 35672:return vm;case 35669:case 35673:return xm;case 5125:return Mm;case 36294:return ym;case 36295:return Sm;case 36296:return bm;case 35678:case 36198:case 36298:case 36306:case 35682:return wm;case 35679:case 36299:case 36307:return Em;case 35680:case 36300:case 36308:case 36293:return Tm;case 36289:case 36303:case 36311:case 36292:return Am}}function Rm(s,t){s.uniform1fv(this.addr,t)}function Pm(s,t){const e=us(t,this.size,2);s.uniform2fv(this.addr,e)}function Lm(s,t){const e=us(t,this.size,3);s.uniform3fv(this.addr,e)}function Dm(s,t){const e=us(t,this.size,4);s.uniform4fv(this.addr,e)}function Im(s,t){const e=us(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function Um(s,t){const e=us(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function Nm(s,t){const e=us(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function zm(s,t){s.uniform1iv(this.addr,t)}function Fm(s,t){s.uniform2iv(this.addr,t)}function Om(s,t){s.uniform3iv(this.addr,t)}function Bm(s,t){s.uniform4iv(this.addr,t)}function km(s,t){s.uniform1uiv(this.addr,t)}function Hm(s,t){s.uniform2uiv(this.addr,t)}function Vm(s,t){s.uniform3uiv(this.addr,t)}function Gm(s,t){s.uniform4uiv(this.addr,t)}function Wm(s,t,e){const n=this.cache,i=t.length,r=Gr(e,i);we(n,r)||(s.uniform1iv(this.addr,r),Ee(n,r));for(let o=0;o!==i;++o)e.setTexture2D(t[o]||wh,r[o])}function Xm(s,t,e){const n=this.cache,i=t.length,r=Gr(e,i);we(n,r)||(s.uniform1iv(this.addr,r),Ee(n,r));for(let o=0;o!==i;++o)e.setTexture3D(t[o]||Th,r[o])}function Ym(s,t,e){const n=this.cache,i=t.length,r=Gr(e,i);we(n,r)||(s.uniform1iv(this.addr,r),Ee(n,r));for(let o=0;o!==i;++o)e.setTextureCube(t[o]||Ah,r[o])}function qm(s,t,e){const n=this.cache,i=t.length,r=Gr(e,i);we(n,r)||(s.uniform1iv(this.addr,r),Ee(n,r));for(let o=0;o!==i;++o)e.setTexture2DArray(t[o]||Eh,r[o])}function $m(s){switch(s){case 5126:return Rm;case 35664:return Pm;case 35665:return Lm;case 35666:return Dm;case 35674:return Im;case 35675:return Um;case 35676:return Nm;case 5124:case 35670:return zm;case 35667:case 35671:return Fm;case 35668:case 35672:return Om;case 35669:case 35673:return Bm;case 5125:return km;case 36294:return Hm;case 36295:return Vm;case 36296:return Gm;case 35678:case 36198:case 36298:case 36306:case 35682:return Wm;case 35679:case 36299:case 36307:return Xm;case 35680:case 36300:case 36308:case 36293:return Ym;case 36289:case 36303:case 36311:case 36292:return qm}}class Zm{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Cm(e.type)}}class Km{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=$m(e.type)}}class Jm{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const i=this.seq;for(let r=0,o=i.length;r!==o;++r){const a=i[r];a.setValue(t,e[a.id],n)}}}const yo=/(\w+)(\])?(\[|\.)?/g;function Zl(s,t){s.seq.push(t),s.map[t.id]=t}function jm(s,t,e){const n=s.name,i=n.length;for(yo.lastIndex=0;;){const r=yo.exec(n),o=yo.lastIndex;let a=r[1];const l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===i){Zl(e,c===void 0?new Zm(a,s,t):new Km(a,s,t));break}else{let u=e.map[a];u===void 0&&(u=new Jm(a),Zl(e,u)),e=u}}}class Tr{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){const r=t.getActiveUniform(e,i),o=t.getUniformLocation(e,r.name);jm(r,o,this)}}setValue(t,e,n,i){const r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){const i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,o=e.length;r!==o;++r){const a=e[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,i)}}static seqWithValue(t,e){const n=[];for(let i=0,r=t.length;i!==r;++i){const o=t[i];o.id in e&&n.push(o)}return n}}function Kl(s,t,e){const n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}const Qm=37297;let t0=0;function e0(s,t){const e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=i;o<r;o++){const a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}const Jl=new kt;function n0(s){Jt._getMatrix(Jl,Jt.workingColorSpace,s);const t=`mat3( ${Jl.elements.map(e=>e.toFixed(4))} )`;switch(Jt.getTransfer(s)){case Vr:return[t,"LinearTransferOETF"];case re:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function jl(s,t,e){const n=s.getShaderParameter(t,s.COMPILE_STATUS),i=s.getShaderInfoLog(t).trim();if(n&&i==="")return"";const r=/ERROR: 0:(\d+)/.exec(i);if(r){const o=parseInt(r[1]);return e.toUpperCase()+`

`+i+`

`+e0(s.getShaderSource(t),o)}else return i}function i0(s,t){const e=n0(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function s0(s,t){let e;switch(t){case Mu:e="Linear";break;case yu:e="Reinhard";break;case Su:e="Cineon";break;case jc:e="ACESFilmic";break;case wu:e="AgX";break;case Eu:e="Neutral";break;case bu:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const ur=new C;function r0(){Jt.getLuminanceCoefficients(ur);const s=ur.x.toFixed(4),t=ur.y.toFixed(4),e=ur.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function o0(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(As).join(`
`)}function a0(s){const t=[];for(const e in s){const n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function l0(s,t){const e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const r=s.getActiveAttrib(t,i),o=r.name;let a=1;r.type===s.FLOAT_MAT2&&(a=2),r.type===s.FLOAT_MAT3&&(a=3),r.type===s.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:s.getAttribLocation(t,o),locationSize:a}}return e}function As(s){return s!==""}function Ql(s,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function tc(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const c0=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ea(s){return s.replace(c0,u0)}const h0=new Map;function u0(s,t){let e=Wt[t];if(e===void 0){const n=h0.get(t);if(n!==void 0)e=Wt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Ea(e)}const d0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ec(s){return s.replace(d0,f0)}function f0(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function nc(s){let t=`precision ${s.precision} float;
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
#define LOW_PRECISION`),t}function p0(s){let t="SHADOWMAP_TYPE_BASIC";return s.shadowMapType===Kc?t="SHADOWMAP_TYPE_PCF":s.shadowMapType===Jc?t="SHADOWMAP_TYPE_PCF_SOFT":s.shadowMapType===zn&&(t="SHADOWMAP_TYPE_VSM"),t}function m0(s){let t="ENVMAP_TYPE_CUBE";if(s.envMap)switch(s.envMapMode){case is:case ss:t="ENVMAP_TYPE_CUBE";break;case Hr:t="ENVMAP_TYPE_CUBE_UV";break}return t}function g0(s){let t="ENVMAP_MODE_REFLECTION";if(s.envMap)switch(s.envMapMode){case ss:t="ENVMAP_MODE_REFRACTION";break}return t}function _0(s){let t="ENVMAP_BLENDING_NONE";if(s.envMap)switch(s.combine){case La:t="ENVMAP_BLENDING_MULTIPLY";break;case vu:t="ENVMAP_BLENDING_MIX";break;case xu:t="ENVMAP_BLENDING_ADD";break}return t}function v0(s){const t=s.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function x0(s,t,e,n){const i=s.getContext(),r=e.defines;let o=e.vertexShader,a=e.fragmentShader;const l=p0(e),c=m0(e),h=g0(e),u=_0(e),d=v0(e),f=o0(e),g=a0(r),_=i.createProgram();let m,p,v=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(As).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(As).join(`
`),p.length>0&&(p+=`
`)):(m=[nc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(As).join(`
`),p=[nc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ei?"#define TONE_MAPPING":"",e.toneMapping!==ei?Wt.tonemapping_pars_fragment:"",e.toneMapping!==ei?s0("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Wt.colorspace_pars_fragment,i0("linearToOutputTexel",e.outputColorSpace),r0(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(As).join(`
`)),o=Ea(o),o=Ql(o,e),o=tc(o,e),a=Ea(a),a=Ql(a,e),a=tc(a,e),o=ec(o),a=ec(a),e.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",e.glslVersion===ml?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===ml?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const y=v+m+o,x=v+p+a,D=Kl(i,i.VERTEX_SHADER,y),E=Kl(i,i.FRAGMENT_SHADER,x);i.attachShader(_,D),i.attachShader(_,E),e.index0AttributeName!==void 0?i.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&i.bindAttribLocation(_,0,"position"),i.linkProgram(_);function T(L){if(s.debug.checkShaderErrors){const H=i.getProgramInfoLog(_).trim(),R=i.getShaderInfoLog(D).trim(),U=i.getShaderInfoLog(E).trim();let I=!0,z=!0;if(i.getProgramParameter(_,i.LINK_STATUS)===!1)if(I=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,_,D,E);else{const k=jl(i,D,"vertex"),G=jl(i,E,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(_,i.VALIDATE_STATUS)+`

Material Name: `+L.name+`
Material Type: `+L.type+`

Program Info Log: `+H+`
`+k+`
`+G)}else H!==""?console.warn("THREE.WebGLProgram: Program Info Log:",H):(R===""||U==="")&&(z=!1);z&&(L.diagnostics={runnable:I,programLog:H,vertexShader:{log:R,prefix:m},fragmentShader:{log:U,prefix:p}})}i.deleteShader(D),i.deleteShader(E),P=new Tr(i,_),S=l0(i,_)}let P;this.getUniforms=function(){return P===void 0&&T(this),P};let S;this.getAttributes=function(){return S===void 0&&T(this),S};let M=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=i.getProgramParameter(_,Qm)),M},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=t0++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=D,this.fragmentShader=E,this}let M0=0;class y0{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,i=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(i)===!1&&(o.add(i),i.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new S0(t),e.set(t,n)),n}}class S0{constructor(t){this.id=M0++,this.code=t,this.usedTimes=0}}function b0(s,t,e,n,i,r,o){const a=new ph,l=new y0,c=new Set,h=[],u=i.logarithmicDepthBuffer,d=i.vertexTextures;let f=i.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(S){return c.add(S),S===0?"uv":`uv${S}`}function m(S,M,L,H,R){const U=H.fog,I=R.geometry,z=S.isMeshStandardMaterial?H.environment:null,k=(S.isMeshStandardMaterial?e:t).get(S.envMap||z),G=k&&k.mapping===Hr?k.image.height:null,Q=g[S.type];S.precision!==null&&(f=i.getMaxPrecision(S.precision),f!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",f,"instead."));const et=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,rt=et!==void 0?et.length:0;let vt=0;I.morphAttributes.position!==void 0&&(vt=1),I.morphAttributes.normal!==void 0&&(vt=2),I.morphAttributes.color!==void 0&&(vt=3);let zt,$,tt,gt;if(Q){const ne=Mn[Q];zt=ne.vertexShader,$=ne.fragmentShader}else zt=S.vertexShader,$=S.fragmentShader,l.update(S),tt=l.getVertexShaderID(S),gt=l.getFragmentShaderID(S);const st=s.getRenderTarget(),Pt=s.state.buffers.depth.getReversed(),Ft=R.isInstancedMesh===!0,Bt=R.isBatchedMesh===!0,me=!!S.map,Zt=!!S.matcap,ve=!!k,B=!!S.aoMap,Qe=!!S.lightMap,Yt=!!S.bumpMap,qt=!!S.normalMap,Lt=!!S.displacementMap,he=!!S.emissiveMap,Rt=!!S.metalnessMap,A=!!S.roughnessMap,b=S.anisotropy>0,W=S.clearcoat>0,K=S.dispersion>0,j=S.iridescence>0,Z=S.sheen>0,St=S.transmission>0,lt=b&&!!S.anisotropyMap,ft=W&&!!S.clearcoatMap,Kt=W&&!!S.clearcoatNormalMap,nt=W&&!!S.clearcoatRoughnessMap,pt=j&&!!S.iridescenceMap,Dt=j&&!!S.iridescenceThicknessMap,Nt=Z&&!!S.sheenColorMap,mt=Z&&!!S.sheenRoughnessMap,$t=!!S.specularMap,Gt=!!S.specularColorMap,ae=!!S.specularIntensityMap,N=St&&!!S.transmissionMap,at=St&&!!S.thicknessMap,q=!!S.gradientMap,J=!!S.alphaMap,dt=S.alphaTest>0,ht=!!S.alphaHash,Ht=!!S.extensions;let ge=ei;S.toneMapped&&(st===null||st.isXRRenderTarget===!0)&&(ge=s.toneMapping);const Re={shaderID:Q,shaderType:S.type,shaderName:S.name,vertexShader:zt,fragmentShader:$,defines:S.defines,customVertexShaderID:tt,customFragmentShaderID:gt,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:f,batching:Bt,batchingColor:Bt&&R._colorsTexture!==null,instancing:Ft,instancingColor:Ft&&R.instanceColor!==null,instancingMorph:Ft&&R.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:st===null?s.outputColorSpace:st.isXRRenderTarget===!0?st.texture.colorSpace:ls,alphaToCoverage:!!S.alphaToCoverage,map:me,matcap:Zt,envMap:ve,envMapMode:ve&&k.mapping,envMapCubeUVHeight:G,aoMap:B,lightMap:Qe,bumpMap:Yt,normalMap:qt,displacementMap:d&&Lt,emissiveMap:he,normalMapObjectSpace:qt&&S.normalMapType===Ru,normalMapTangentSpace:qt&&S.normalMapType===ch,metalnessMap:Rt,roughnessMap:A,anisotropy:b,anisotropyMap:lt,clearcoat:W,clearcoatMap:ft,clearcoatNormalMap:Kt,clearcoatRoughnessMap:nt,dispersion:K,iridescence:j,iridescenceMap:pt,iridescenceThicknessMap:Dt,sheen:Z,sheenColorMap:Nt,sheenRoughnessMap:mt,specularMap:$t,specularColorMap:Gt,specularIntensityMap:ae,transmission:St,transmissionMap:N,thicknessMap:at,gradientMap:q,opaque:S.transparent===!1&&S.blending===Qi&&S.alphaToCoverage===!1,alphaMap:J,alphaTest:dt,alphaHash:ht,combine:S.combine,mapUv:me&&_(S.map.channel),aoMapUv:B&&_(S.aoMap.channel),lightMapUv:Qe&&_(S.lightMap.channel),bumpMapUv:Yt&&_(S.bumpMap.channel),normalMapUv:qt&&_(S.normalMap.channel),displacementMapUv:Lt&&_(S.displacementMap.channel),emissiveMapUv:he&&_(S.emissiveMap.channel),metalnessMapUv:Rt&&_(S.metalnessMap.channel),roughnessMapUv:A&&_(S.roughnessMap.channel),anisotropyMapUv:lt&&_(S.anisotropyMap.channel),clearcoatMapUv:ft&&_(S.clearcoatMap.channel),clearcoatNormalMapUv:Kt&&_(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:nt&&_(S.clearcoatRoughnessMap.channel),iridescenceMapUv:pt&&_(S.iridescenceMap.channel),iridescenceThicknessMapUv:Dt&&_(S.iridescenceThicknessMap.channel),sheenColorMapUv:Nt&&_(S.sheenColorMap.channel),sheenRoughnessMapUv:mt&&_(S.sheenRoughnessMap.channel),specularMapUv:$t&&_(S.specularMap.channel),specularColorMapUv:Gt&&_(S.specularColorMap.channel),specularIntensityMapUv:ae&&_(S.specularIntensityMap.channel),transmissionMapUv:N&&_(S.transmissionMap.channel),thicknessMapUv:at&&_(S.thicknessMap.channel),alphaMapUv:J&&_(S.alphaMap.channel),vertexTangents:!!I.attributes.tangent&&(qt||b),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,pointsUvs:R.isPoints===!0&&!!I.attributes.uv&&(me||J),fog:!!U,useFog:S.fog===!0,fogExp2:!!U&&U.isFogExp2,flatShading:S.flatShading===!0,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:Pt,skinning:R.isSkinnedMesh===!0,morphTargets:I.morphAttributes.position!==void 0,morphNormals:I.morphAttributes.normal!==void 0,morphColors:I.morphAttributes.color!==void 0,morphTargetsCount:rt,morphTextureStride:vt,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:S.dithering,shadowMapEnabled:s.shadowMap.enabled&&L.length>0,shadowMapType:s.shadowMap.type,toneMapping:ge,decodeVideoTexture:me&&S.map.isVideoTexture===!0&&Jt.getTransfer(S.map.colorSpace)===re,decodeVideoTextureEmissive:he&&S.emissiveMap.isVideoTexture===!0&&Jt.getTransfer(S.emissiveMap.colorSpace)===re,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===Ie,flipSided:S.side===ke,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionClipCullDistance:Ht&&S.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ht&&S.extensions.multiDraw===!0||Bt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()};return Re.vertexUv1s=c.has(1),Re.vertexUv2s=c.has(2),Re.vertexUv3s=c.has(3),c.clear(),Re}function p(S){const M=[];if(S.shaderID?M.push(S.shaderID):(M.push(S.customVertexShaderID),M.push(S.customFragmentShaderID)),S.defines!==void 0)for(const L in S.defines)M.push(L),M.push(S.defines[L]);return S.isRawShaderMaterial===!1&&(v(M,S),y(M,S),M.push(s.outputColorSpace)),M.push(S.customProgramCacheKey),M.join()}function v(S,M){S.push(M.precision),S.push(M.outputColorSpace),S.push(M.envMapMode),S.push(M.envMapCubeUVHeight),S.push(M.mapUv),S.push(M.alphaMapUv),S.push(M.lightMapUv),S.push(M.aoMapUv),S.push(M.bumpMapUv),S.push(M.normalMapUv),S.push(M.displacementMapUv),S.push(M.emissiveMapUv),S.push(M.metalnessMapUv),S.push(M.roughnessMapUv),S.push(M.anisotropyMapUv),S.push(M.clearcoatMapUv),S.push(M.clearcoatNormalMapUv),S.push(M.clearcoatRoughnessMapUv),S.push(M.iridescenceMapUv),S.push(M.iridescenceThicknessMapUv),S.push(M.sheenColorMapUv),S.push(M.sheenRoughnessMapUv),S.push(M.specularMapUv),S.push(M.specularColorMapUv),S.push(M.specularIntensityMapUv),S.push(M.transmissionMapUv),S.push(M.thicknessMapUv),S.push(M.combine),S.push(M.fogExp2),S.push(M.sizeAttenuation),S.push(M.morphTargetsCount),S.push(M.morphAttributeCount),S.push(M.numDirLights),S.push(M.numPointLights),S.push(M.numSpotLights),S.push(M.numSpotLightMaps),S.push(M.numHemiLights),S.push(M.numRectAreaLights),S.push(M.numDirLightShadows),S.push(M.numPointLightShadows),S.push(M.numSpotLightShadows),S.push(M.numSpotLightShadowsWithMaps),S.push(M.numLightProbes),S.push(M.shadowMapType),S.push(M.toneMapping),S.push(M.numClippingPlanes),S.push(M.numClipIntersection),S.push(M.depthPacking)}function y(S,M){a.disableAll(),M.supportsVertexTextures&&a.enable(0),M.instancing&&a.enable(1),M.instancingColor&&a.enable(2),M.instancingMorph&&a.enable(3),M.matcap&&a.enable(4),M.envMap&&a.enable(5),M.normalMapObjectSpace&&a.enable(6),M.normalMapTangentSpace&&a.enable(7),M.clearcoat&&a.enable(8),M.iridescence&&a.enable(9),M.alphaTest&&a.enable(10),M.vertexColors&&a.enable(11),M.vertexAlphas&&a.enable(12),M.vertexUv1s&&a.enable(13),M.vertexUv2s&&a.enable(14),M.vertexUv3s&&a.enable(15),M.vertexTangents&&a.enable(16),M.anisotropy&&a.enable(17),M.alphaHash&&a.enable(18),M.batching&&a.enable(19),M.dispersion&&a.enable(20),M.batchingColor&&a.enable(21),S.push(a.mask),a.disableAll(),M.fog&&a.enable(0),M.useFog&&a.enable(1),M.flatShading&&a.enable(2),M.logarithmicDepthBuffer&&a.enable(3),M.reverseDepthBuffer&&a.enable(4),M.skinning&&a.enable(5),M.morphTargets&&a.enable(6),M.morphNormals&&a.enable(7),M.morphColors&&a.enable(8),M.premultipliedAlpha&&a.enable(9),M.shadowMapEnabled&&a.enable(10),M.doubleSided&&a.enable(11),M.flipSided&&a.enable(12),M.useDepthPacking&&a.enable(13),M.dithering&&a.enable(14),M.transmission&&a.enable(15),M.sheen&&a.enable(16),M.opaque&&a.enable(17),M.pointsUvs&&a.enable(18),M.decodeVideoTexture&&a.enable(19),M.decodeVideoTextureEmissive&&a.enable(20),M.alphaToCoverage&&a.enable(21),S.push(a.mask)}function x(S){const M=g[S.type];let L;if(M){const H=Mn[M];L=rd.clone(H.uniforms)}else L=S.uniforms;return L}function D(S,M){let L;for(let H=0,R=h.length;H<R;H++){const U=h[H];if(U.cacheKey===M){L=U,++L.usedTimes;break}}return L===void 0&&(L=new x0(s,M,S,r),h.push(L)),L}function E(S){if(--S.usedTimes===0){const M=h.indexOf(S);h[M]=h[h.length-1],h.pop(),S.destroy()}}function T(S){l.remove(S)}function P(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:x,acquireProgram:D,releaseProgram:E,releaseShaderCache:T,programs:h,dispose:P}}function w0(){let s=new WeakMap;function t(o){return s.has(o)}function e(o){let a=s.get(o);return a===void 0&&(a={},s.set(o,a)),a}function n(o){s.delete(o)}function i(o,a,l){s.get(o)[a]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function E0(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.z!==t.z?s.z-t.z:s.id-t.id}function ic(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function sc(){const s=[];let t=0;const e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function o(u,d,f,g,_,m){let p=s[t];return p===void 0?(p={id:u.id,object:u,geometry:d,material:f,groupOrder:g,renderOrder:u.renderOrder,z:_,group:m},s[t]=p):(p.id=u.id,p.object=u,p.geometry=d,p.material=f,p.groupOrder=g,p.renderOrder=u.renderOrder,p.z=_,p.group=m),t++,p}function a(u,d,f,g,_,m){const p=o(u,d,f,g,_,m);f.transmission>0?n.push(p):f.transparent===!0?i.push(p):e.push(p)}function l(u,d,f,g,_,m){const p=o(u,d,f,g,_,m);f.transmission>0?n.unshift(p):f.transparent===!0?i.unshift(p):e.unshift(p)}function c(u,d){e.length>1&&e.sort(u||E0),n.length>1&&n.sort(d||ic),i.length>1&&i.sort(d||ic)}function h(){for(let u=t,d=s.length;u<d;u++){const f=s[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:a,unshift:l,finish:h,sort:c}}function T0(){let s=new WeakMap;function t(n,i){const r=s.get(n);let o;return r===void 0?(o=new sc,s.set(n,[o])):i>=r.length?(o=new sc,r.push(o)):o=r[i],o}function e(){s=new WeakMap}return{get:t,dispose:e}}function A0(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new C,color:new Et};break;case"SpotLight":e={position:new C,direction:new C,color:new Et,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new C,color:new Et,distance:0,decay:0};break;case"HemisphereLight":e={direction:new C,skyColor:new Et,groundColor:new Et};break;case"RectAreaLight":e={color:new Et,position:new C,halfWidth:new C,halfHeight:new C};break}return s[t.id]=e,e}}}function C0(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ct};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ct};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ct,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}let R0=0;function P0(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function L0(s){const t=new A0,e=C0(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new C);const i=new C,r=new se,o=new se;function a(c){let h=0,u=0,d=0;for(let S=0;S<9;S++)n.probe[S].set(0,0,0);let f=0,g=0,_=0,m=0,p=0,v=0,y=0,x=0,D=0,E=0,T=0;c.sort(P0);for(let S=0,M=c.length;S<M;S++){const L=c[S],H=L.color,R=L.intensity,U=L.distance,I=L.shadow&&L.shadow.map?L.shadow.map.texture:null;if(L.isAmbientLight)h+=H.r*R,u+=H.g*R,d+=H.b*R;else if(L.isLightProbe){for(let z=0;z<9;z++)n.probe[z].addScaledVector(L.sh.coefficients[z],R);T++}else if(L.isDirectionalLight){const z=t.get(L);if(z.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){const k=L.shadow,G=e.get(L);G.shadowIntensity=k.intensity,G.shadowBias=k.bias,G.shadowNormalBias=k.normalBias,G.shadowRadius=k.radius,G.shadowMapSize=k.mapSize,n.directionalShadow[f]=G,n.directionalShadowMap[f]=I,n.directionalShadowMatrix[f]=L.shadow.matrix,v++}n.directional[f]=z,f++}else if(L.isSpotLight){const z=t.get(L);z.position.setFromMatrixPosition(L.matrixWorld),z.color.copy(H).multiplyScalar(R),z.distance=U,z.coneCos=Math.cos(L.angle),z.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),z.decay=L.decay,n.spot[_]=z;const k=L.shadow;if(L.map&&(n.spotLightMap[D]=L.map,D++,k.updateMatrices(L),L.castShadow&&E++),n.spotLightMatrix[_]=k.matrix,L.castShadow){const G=e.get(L);G.shadowIntensity=k.intensity,G.shadowBias=k.bias,G.shadowNormalBias=k.normalBias,G.shadowRadius=k.radius,G.shadowMapSize=k.mapSize,n.spotShadow[_]=G,n.spotShadowMap[_]=I,x++}_++}else if(L.isRectAreaLight){const z=t.get(L);z.color.copy(H).multiplyScalar(R),z.halfWidth.set(L.width*.5,0,0),z.halfHeight.set(0,L.height*.5,0),n.rectArea[m]=z,m++}else if(L.isPointLight){const z=t.get(L);if(z.color.copy(L.color).multiplyScalar(L.intensity),z.distance=L.distance,z.decay=L.decay,L.castShadow){const k=L.shadow,G=e.get(L);G.shadowIntensity=k.intensity,G.shadowBias=k.bias,G.shadowNormalBias=k.normalBias,G.shadowRadius=k.radius,G.shadowMapSize=k.mapSize,G.shadowCameraNear=k.camera.near,G.shadowCameraFar=k.camera.far,n.pointShadow[g]=G,n.pointShadowMap[g]=I,n.pointShadowMatrix[g]=L.shadow.matrix,y++}n.point[g]=z,g++}else if(L.isHemisphereLight){const z=t.get(L);z.skyColor.copy(L.color).multiplyScalar(R),z.groundColor.copy(L.groundColor).multiplyScalar(R),n.hemi[p]=z,p++}}m>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ot.LTC_FLOAT_1,n.rectAreaLTC2=ot.LTC_FLOAT_2):(n.rectAreaLTC1=ot.LTC_HALF_1,n.rectAreaLTC2=ot.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;const P=n.hash;(P.directionalLength!==f||P.pointLength!==g||P.spotLength!==_||P.rectAreaLength!==m||P.hemiLength!==p||P.numDirectionalShadows!==v||P.numPointShadows!==y||P.numSpotShadows!==x||P.numSpotMaps!==D||P.numLightProbes!==T)&&(n.directional.length=f,n.spot.length=_,n.rectArea.length=m,n.point.length=g,n.hemi.length=p,n.directionalShadow.length=v,n.directionalShadowMap.length=v,n.pointShadow.length=y,n.pointShadowMap.length=y,n.spotShadow.length=x,n.spotShadowMap.length=x,n.directionalShadowMatrix.length=v,n.pointShadowMatrix.length=y,n.spotLightMatrix.length=x+D-E,n.spotLightMap.length=D,n.numSpotLightShadowsWithMaps=E,n.numLightProbes=T,P.directionalLength=f,P.pointLength=g,P.spotLength=_,P.rectAreaLength=m,P.hemiLength=p,P.numDirectionalShadows=v,P.numPointShadows=y,P.numSpotShadows=x,P.numSpotMaps=D,P.numLightProbes=T,n.version=R0++)}function l(c,h){let u=0,d=0,f=0,g=0,_=0;const m=h.matrixWorldInverse;for(let p=0,v=c.length;p<v;p++){const y=c[p];if(y.isDirectionalLight){const x=n.directional[u];x.direction.setFromMatrixPosition(y.matrixWorld),i.setFromMatrixPosition(y.target.matrixWorld),x.direction.sub(i),x.direction.transformDirection(m),u++}else if(y.isSpotLight){const x=n.spot[f];x.position.setFromMatrixPosition(y.matrixWorld),x.position.applyMatrix4(m),x.direction.setFromMatrixPosition(y.matrixWorld),i.setFromMatrixPosition(y.target.matrixWorld),x.direction.sub(i),x.direction.transformDirection(m),f++}else if(y.isRectAreaLight){const x=n.rectArea[g];x.position.setFromMatrixPosition(y.matrixWorld),x.position.applyMatrix4(m),o.identity(),r.copy(y.matrixWorld),r.premultiply(m),o.extractRotation(r),x.halfWidth.set(y.width*.5,0,0),x.halfHeight.set(0,y.height*.5,0),x.halfWidth.applyMatrix4(o),x.halfHeight.applyMatrix4(o),g++}else if(y.isPointLight){const x=n.point[d];x.position.setFromMatrixPosition(y.matrixWorld),x.position.applyMatrix4(m),d++}else if(y.isHemisphereLight){const x=n.hemi[_];x.direction.setFromMatrixPosition(y.matrixWorld),x.direction.transformDirection(m),_++}}}return{setup:a,setupView:l,state:n}}function rc(s){const t=new L0(s),e=[],n=[];function i(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function o(h){n.push(h)}function a(){t.setup(e)}function l(h){t.setupView(e,h)}const c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:i,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function D0(s){let t=new WeakMap;function e(i,r=0){const o=t.get(i);let a;return o===void 0?(a=new rc(s),t.set(i,[a])):r>=o.length?(a=new rc(s),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}class I0 extends hs{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=Au,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class U0 extends hs{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const N0=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,z0=`uniform sampler2D shadow_pass;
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
}`;function F0(s,t,e){let n=new Ba;const i=new ct,r=new ct,o=new _e,a=new I0({depthPacking:Cu}),l=new U0,c={},h=e.maxTextureSize,u={[si]:ke,[ke]:si,[Ie]:Ie},d=new ri({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ct},radius:{value:4}},vertexShader:N0,fragmentShader:z0}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const g=new be;g.setAttribute("position",new je(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new Tt(g,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Kc;let p=this.type;this.render=function(E,T,P){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||E.length===0)return;const S=s.getRenderTarget(),M=s.getActiveCubeFace(),L=s.getActiveMipmapLevel(),H=s.state;H.setBlending(ti),H.buffers.color.setClear(1,1,1,1),H.buffers.depth.setTest(!0),H.setScissorTest(!1);const R=p!==zn&&this.type===zn,U=p===zn&&this.type!==zn;for(let I=0,z=E.length;I<z;I++){const k=E[I],G=k.shadow;if(G===void 0){console.warn("THREE.WebGLShadowMap:",k,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;i.copy(G.mapSize);const Q=G.getFrameExtents();if(i.multiply(Q),r.copy(G.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/Q.x),i.x=r.x*Q.x,G.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/Q.y),i.y=r.y*Q.y,G.mapSize.y=r.y)),G.map===null||R===!0||U===!0){const rt=this.type!==zn?{minFilter:Je,magFilter:Je}:{};G.map!==null&&G.map.dispose(),G.map=new Ei(i.x,i.y,rt),G.map.texture.name=k.name+".shadowMap",G.camera.updateProjectionMatrix()}s.setRenderTarget(G.map),s.clear();const et=G.getViewportCount();for(let rt=0;rt<et;rt++){const vt=G.getViewport(rt);o.set(r.x*vt.x,r.y*vt.y,r.x*vt.z,r.y*vt.w),H.viewport(o),G.updateMatrices(k,rt),n=G.getFrustum(),x(T,P,G.camera,k,this.type)}G.isPointLightShadow!==!0&&this.type===zn&&v(G,P),G.needsUpdate=!1}p=this.type,m.needsUpdate=!1,s.setRenderTarget(S,M,L)};function v(E,T){const P=t.update(_);d.defines.VSM_SAMPLES!==E.blurSamples&&(d.defines.VSM_SAMPLES=E.blurSamples,f.defines.VSM_SAMPLES=E.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),E.mapPass===null&&(E.mapPass=new Ei(i.x,i.y)),d.uniforms.shadow_pass.value=E.map.texture,d.uniforms.resolution.value=E.mapSize,d.uniforms.radius.value=E.radius,s.setRenderTarget(E.mapPass),s.clear(),s.renderBufferDirect(T,null,P,d,_,null),f.uniforms.shadow_pass.value=E.mapPass.texture,f.uniforms.resolution.value=E.mapSize,f.uniforms.radius.value=E.radius,s.setRenderTarget(E.map),s.clear(),s.renderBufferDirect(T,null,P,f,_,null)}function y(E,T,P,S){let M=null;const L=P.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(L!==void 0)M=L;else if(M=P.isPointLight===!0?l:a,s.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0){const H=M.uuid,R=T.uuid;let U=c[H];U===void 0&&(U={},c[H]=U);let I=U[R];I===void 0&&(I=M.clone(),U[R]=I,T.addEventListener("dispose",D)),M=I}if(M.visible=T.visible,M.wireframe=T.wireframe,S===zn?M.side=T.shadowSide!==null?T.shadowSide:T.side:M.side=T.shadowSide!==null?T.shadowSide:u[T.side],M.alphaMap=T.alphaMap,M.alphaTest=T.alphaTest,M.map=T.map,M.clipShadows=T.clipShadows,M.clippingPlanes=T.clippingPlanes,M.clipIntersection=T.clipIntersection,M.displacementMap=T.displacementMap,M.displacementScale=T.displacementScale,M.displacementBias=T.displacementBias,M.wireframeLinewidth=T.wireframeLinewidth,M.linewidth=T.linewidth,P.isPointLight===!0&&M.isMeshDistanceMaterial===!0){const H=s.properties.get(M);H.light=P}return M}function x(E,T,P,S,M){if(E.visible===!1)return;if(E.layers.test(T.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&M===zn)&&(!E.frustumCulled||n.intersectsObject(E))){E.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse,E.matrixWorld);const R=t.update(E),U=E.material;if(Array.isArray(U)){const I=R.groups;for(let z=0,k=I.length;z<k;z++){const G=I[z],Q=U[G.materialIndex];if(Q&&Q.visible){const et=y(E,Q,S,M);E.onBeforeShadow(s,E,T,P,R,et,G),s.renderBufferDirect(P,null,R,et,E,G),E.onAfterShadow(s,E,T,P,R,et,G)}}}else if(U.visible){const I=y(E,U,S,M);E.onBeforeShadow(s,E,T,P,R,I,null),s.renderBufferDirect(P,null,R,I,E,null),E.onAfterShadow(s,E,T,P,R,I,null)}}const H=E.children;for(let R=0,U=H.length;R<U;R++)x(H[R],T,P,S,M)}function D(E){E.target.removeEventListener("dispose",D);for(const P in c){const S=c[P],M=E.target.uuid;M in S&&(S[M].dispose(),delete S[M])}}}const O0={[ko]:Ho,[Vo]:Xo,[Go]:Yo,[ns]:Wo,[Ho]:ko,[Xo]:Vo,[Yo]:Go,[Wo]:ns};function B0(s,t){function e(){let N=!1;const at=new _e;let q=null;const J=new _e(0,0,0,0);return{setMask:function(dt){q!==dt&&!N&&(s.colorMask(dt,dt,dt,dt),q=dt)},setLocked:function(dt){N=dt},setClear:function(dt,ht,Ht,ge,Re){Re===!0&&(dt*=ge,ht*=ge,Ht*=ge),at.set(dt,ht,Ht,ge),J.equals(at)===!1&&(s.clearColor(dt,ht,Ht,ge),J.copy(at))},reset:function(){N=!1,q=null,J.set(-1,0,0,0)}}}function n(){let N=!1,at=!1,q=null,J=null,dt=null;return{setReversed:function(ht){if(at!==ht){const Ht=t.get("EXT_clip_control");at?Ht.clipControlEXT(Ht.LOWER_LEFT_EXT,Ht.ZERO_TO_ONE_EXT):Ht.clipControlEXT(Ht.LOWER_LEFT_EXT,Ht.NEGATIVE_ONE_TO_ONE_EXT);const ge=dt;dt=null,this.setClear(ge)}at=ht},getReversed:function(){return at},setTest:function(ht){ht?st(s.DEPTH_TEST):Pt(s.DEPTH_TEST)},setMask:function(ht){q!==ht&&!N&&(s.depthMask(ht),q=ht)},setFunc:function(ht){if(at&&(ht=O0[ht]),J!==ht){switch(ht){case ko:s.depthFunc(s.NEVER);break;case Ho:s.depthFunc(s.ALWAYS);break;case Vo:s.depthFunc(s.LESS);break;case ns:s.depthFunc(s.LEQUAL);break;case Go:s.depthFunc(s.EQUAL);break;case Wo:s.depthFunc(s.GEQUAL);break;case Xo:s.depthFunc(s.GREATER);break;case Yo:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}J=ht}},setLocked:function(ht){N=ht},setClear:function(ht){dt!==ht&&(at&&(ht=1-ht),s.clearDepth(ht),dt=ht)},reset:function(){N=!1,q=null,J=null,dt=null,at=!1}}}function i(){let N=!1,at=null,q=null,J=null,dt=null,ht=null,Ht=null,ge=null,Re=null;return{setTest:function(ne){N||(ne?st(s.STENCIL_TEST):Pt(s.STENCIL_TEST))},setMask:function(ne){at!==ne&&!N&&(s.stencilMask(ne),at=ne)},setFunc:function(ne,ln,Cn){(q!==ne||J!==ln||dt!==Cn)&&(s.stencilFunc(ne,ln,Cn),q=ne,J=ln,dt=Cn)},setOp:function(ne,ln,Cn){(ht!==ne||Ht!==ln||ge!==Cn)&&(s.stencilOp(ne,ln,Cn),ht=ne,Ht=ln,ge=Cn)},setLocked:function(ne){N=ne},setClear:function(ne){Re!==ne&&(s.clearStencil(ne),Re=ne)},reset:function(){N=!1,at=null,q=null,J=null,dt=null,ht=null,Ht=null,ge=null,Re=null}}}const r=new e,o=new n,a=new i,l=new WeakMap,c=new WeakMap;let h={},u={},d=new WeakMap,f=[],g=null,_=!1,m=null,p=null,v=null,y=null,x=null,D=null,E=null,T=new Et(0,0,0),P=0,S=!1,M=null,L=null,H=null,R=null,U=null;const I=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let z=!1,k=0;const G=s.getParameter(s.VERSION);G.indexOf("WebGL")!==-1?(k=parseFloat(/^WebGL (\d)/.exec(G)[1]),z=k>=1):G.indexOf("OpenGL ES")!==-1&&(k=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),z=k>=2);let Q=null,et={};const rt=s.getParameter(s.SCISSOR_BOX),vt=s.getParameter(s.VIEWPORT),zt=new _e().fromArray(rt),$=new _e().fromArray(vt);function tt(N,at,q,J){const dt=new Uint8Array(4),ht=s.createTexture();s.bindTexture(N,ht),s.texParameteri(N,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(N,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Ht=0;Ht<q;Ht++)N===s.TEXTURE_3D||N===s.TEXTURE_2D_ARRAY?s.texImage3D(at,0,s.RGBA,1,1,J,0,s.RGBA,s.UNSIGNED_BYTE,dt):s.texImage2D(at+Ht,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,dt);return ht}const gt={};gt[s.TEXTURE_2D]=tt(s.TEXTURE_2D,s.TEXTURE_2D,1),gt[s.TEXTURE_CUBE_MAP]=tt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),gt[s.TEXTURE_2D_ARRAY]=tt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),gt[s.TEXTURE_3D]=tt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),st(s.DEPTH_TEST),o.setFunc(ns),Yt(!1),qt(ul),st(s.CULL_FACE),B(ti);function st(N){h[N]!==!0&&(s.enable(N),h[N]=!0)}function Pt(N){h[N]!==!1&&(s.disable(N),h[N]=!1)}function Ft(N,at){return u[N]!==at?(s.bindFramebuffer(N,at),u[N]=at,N===s.DRAW_FRAMEBUFFER&&(u[s.FRAMEBUFFER]=at),N===s.FRAMEBUFFER&&(u[s.DRAW_FRAMEBUFFER]=at),!0):!1}function Bt(N,at){let q=f,J=!1;if(N){q=d.get(at),q===void 0&&(q=[],d.set(at,q));const dt=N.textures;if(q.length!==dt.length||q[0]!==s.COLOR_ATTACHMENT0){for(let ht=0,Ht=dt.length;ht<Ht;ht++)q[ht]=s.COLOR_ATTACHMENT0+ht;q.length=dt.length,J=!0}}else q[0]!==s.BACK&&(q[0]=s.BACK,J=!0);J&&s.drawBuffers(q)}function me(N){return g!==N?(s.useProgram(N),g=N,!0):!1}const Zt={[_i]:s.FUNC_ADD,[eu]:s.FUNC_SUBTRACT,[nu]:s.FUNC_REVERSE_SUBTRACT};Zt[iu]=s.MIN,Zt[su]=s.MAX;const ve={[ru]:s.ZERO,[ou]:s.ONE,[au]:s.SRC_COLOR,[Oo]:s.SRC_ALPHA,[fu]:s.SRC_ALPHA_SATURATE,[uu]:s.DST_COLOR,[cu]:s.DST_ALPHA,[lu]:s.ONE_MINUS_SRC_COLOR,[Bo]:s.ONE_MINUS_SRC_ALPHA,[du]:s.ONE_MINUS_DST_COLOR,[hu]:s.ONE_MINUS_DST_ALPHA,[pu]:s.CONSTANT_COLOR,[mu]:s.ONE_MINUS_CONSTANT_COLOR,[gu]:s.CONSTANT_ALPHA,[_u]:s.ONE_MINUS_CONSTANT_ALPHA};function B(N,at,q,J,dt,ht,Ht,ge,Re,ne){if(N===ti){_===!0&&(Pt(s.BLEND),_=!1);return}if(_===!1&&(st(s.BLEND),_=!0),N!==tu){if(N!==m||ne!==S){if((p!==_i||x!==_i)&&(s.blendEquation(s.FUNC_ADD),p=_i,x=_i),ne)switch(N){case Qi:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Rr:s.blendFunc(s.ONE,s.ONE);break;case dl:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case fl:s.blendFuncSeparate(s.ZERO,s.SRC_COLOR,s.ZERO,s.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",N);break}else switch(N){case Qi:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Rr:s.blendFunc(s.SRC_ALPHA,s.ONE);break;case dl:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case fl:s.blendFunc(s.ZERO,s.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",N);break}v=null,y=null,D=null,E=null,T.set(0,0,0),P=0,m=N,S=ne}return}dt=dt||at,ht=ht||q,Ht=Ht||J,(at!==p||dt!==x)&&(s.blendEquationSeparate(Zt[at],Zt[dt]),p=at,x=dt),(q!==v||J!==y||ht!==D||Ht!==E)&&(s.blendFuncSeparate(ve[q],ve[J],ve[ht],ve[Ht]),v=q,y=J,D=ht,E=Ht),(ge.equals(T)===!1||Re!==P)&&(s.blendColor(ge.r,ge.g,ge.b,Re),T.copy(ge),P=Re),m=N,S=!1}function Qe(N,at){N.side===Ie?Pt(s.CULL_FACE):st(s.CULL_FACE);let q=N.side===ke;at&&(q=!q),Yt(q),N.blending===Qi&&N.transparent===!1?B(ti):B(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),o.setFunc(N.depthFunc),o.setTest(N.depthTest),o.setMask(N.depthWrite),r.setMask(N.colorWrite);const J=N.stencilWrite;a.setTest(J),J&&(a.setMask(N.stencilWriteMask),a.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),a.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),he(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?st(s.SAMPLE_ALPHA_TO_COVERAGE):Pt(s.SAMPLE_ALPHA_TO_COVERAGE)}function Yt(N){M!==N&&(N?s.frontFace(s.CW):s.frontFace(s.CCW),M=N)}function qt(N){N!==jh?(st(s.CULL_FACE),N!==L&&(N===ul?s.cullFace(s.BACK):N===Qh?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Pt(s.CULL_FACE),L=N}function Lt(N){N!==H&&(z&&s.lineWidth(N),H=N)}function he(N,at,q){N?(st(s.POLYGON_OFFSET_FILL),(R!==at||U!==q)&&(s.polygonOffset(at,q),R=at,U=q)):Pt(s.POLYGON_OFFSET_FILL)}function Rt(N){N?st(s.SCISSOR_TEST):Pt(s.SCISSOR_TEST)}function A(N){N===void 0&&(N=s.TEXTURE0+I-1),Q!==N&&(s.activeTexture(N),Q=N)}function b(N,at,q){q===void 0&&(Q===null?q=s.TEXTURE0+I-1:q=Q);let J=et[q];J===void 0&&(J={type:void 0,texture:void 0},et[q]=J),(J.type!==N||J.texture!==at)&&(Q!==q&&(s.activeTexture(q),Q=q),s.bindTexture(N,at||gt[N]),J.type=N,J.texture=at)}function W(){const N=et[Q];N!==void 0&&N.type!==void 0&&(s.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function K(){try{s.compressedTexImage2D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function j(){try{s.compressedTexImage3D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Z(){try{s.texSubImage2D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function St(){try{s.texSubImage3D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function lt(){try{s.compressedTexSubImage2D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function ft(){try{s.compressedTexSubImage3D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Kt(){try{s.texStorage2D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function nt(){try{s.texStorage3D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function pt(){try{s.texImage2D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Dt(){try{s.texImage3D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Nt(N){zt.equals(N)===!1&&(s.scissor(N.x,N.y,N.z,N.w),zt.copy(N))}function mt(N){$.equals(N)===!1&&(s.viewport(N.x,N.y,N.z,N.w),$.copy(N))}function $t(N,at){let q=c.get(at);q===void 0&&(q=new WeakMap,c.set(at,q));let J=q.get(N);J===void 0&&(J=s.getUniformBlockIndex(at,N.name),q.set(N,J))}function Gt(N,at){const J=c.get(at).get(N);l.get(at)!==J&&(s.uniformBlockBinding(at,J,N.__bindingPointIndex),l.set(at,J))}function ae(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),o.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),h={},Q=null,et={},u={},d=new WeakMap,f=[],g=null,_=!1,m=null,p=null,v=null,y=null,x=null,D=null,E=null,T=new Et(0,0,0),P=0,S=!1,M=null,L=null,H=null,R=null,U=null,zt.set(0,0,s.canvas.width,s.canvas.height),$.set(0,0,s.canvas.width,s.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:st,disable:Pt,bindFramebuffer:Ft,drawBuffers:Bt,useProgram:me,setBlending:B,setMaterial:Qe,setFlipSided:Yt,setCullFace:qt,setLineWidth:Lt,setPolygonOffset:he,setScissorTest:Rt,activeTexture:A,bindTexture:b,unbindTexture:W,compressedTexImage2D:K,compressedTexImage3D:j,texImage2D:pt,texImage3D:Dt,updateUBOMapping:$t,uniformBlockBinding:Gt,texStorage2D:Kt,texStorage3D:nt,texSubImage2D:Z,texSubImage3D:St,compressedTexSubImage2D:lt,compressedTexSubImage3D:ft,scissor:Nt,viewport:mt,reset:ae}}function oc(s,t,e,n){const i=k0(n);switch(e){case ih:return s*t;case rh:return s*t;case oh:return s*t*2;case Na:return s*t/i.components*i.byteLength;case za:return s*t/i.components*i.byteLength;case ah:return s*t*2/i.components*i.byteLength;case Fa:return s*t*2/i.components*i.byteLength;case sh:return s*t*3/i.components*i.byteLength;case pn:return s*t*4/i.components*i.byteLength;case Oa:return s*t*4/i.components*i.byteLength;case yr:case Sr:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case br:case wr:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case jo:case ta:return Math.max(s,16)*Math.max(t,8)/4;case Jo:case Qo:return Math.max(s,8)*Math.max(t,8)/2;case ea:case na:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case ia:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case sa:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case ra:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case oa:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case aa:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case la:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case ca:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case ha:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case ua:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case da:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case fa:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case pa:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case ma:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case ga:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case _a:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case Er:case va:case xa:return Math.ceil(s/4)*Math.ceil(t/4)*16;case lh:case Ma:return Math.ceil(s/4)*Math.ceil(t/4)*8;case ya:case Sa:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function k0(s){switch(s){case Bn:case th:return{byteLength:1,components:1};case zs:case eh:case Bs:return{byteLength:2,components:1};case Ia:case Ua:return{byteLength:2,components:4};case wi:case Da:case wn:return{byteLength:4,components:1};case nh:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}function H0(s,t,e,n,i,r,o){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ct,h=new WeakMap;let u;const d=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(A,b){return f?new OffscreenCanvas(A,b):Lr("canvas")}function _(A,b,W){let K=1;const j=Rt(A);if((j.width>W||j.height>W)&&(K=W/Math.max(j.width,j.height)),K<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){const Z=Math.floor(K*j.width),St=Math.floor(K*j.height);u===void 0&&(u=g(Z,St));const lt=b?g(Z,St):u;return lt.width=Z,lt.height=St,lt.getContext("2d").drawImage(A,0,0,Z,St),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+j.width+"x"+j.height+") to ("+Z+"x"+St+")."),lt}else return"data"in A&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+j.width+"x"+j.height+")."),A;return A}function m(A){return A.generateMipmaps}function p(A){s.generateMipmap(A)}function v(A){return A.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?s.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function y(A,b,W,K,j=!1){if(A!==null){if(s[A]!==void 0)return s[A];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let Z=b;if(b===s.RED&&(W===s.FLOAT&&(Z=s.R32F),W===s.HALF_FLOAT&&(Z=s.R16F),W===s.UNSIGNED_BYTE&&(Z=s.R8)),b===s.RED_INTEGER&&(W===s.UNSIGNED_BYTE&&(Z=s.R8UI),W===s.UNSIGNED_SHORT&&(Z=s.R16UI),W===s.UNSIGNED_INT&&(Z=s.R32UI),W===s.BYTE&&(Z=s.R8I),W===s.SHORT&&(Z=s.R16I),W===s.INT&&(Z=s.R32I)),b===s.RG&&(W===s.FLOAT&&(Z=s.RG32F),W===s.HALF_FLOAT&&(Z=s.RG16F),W===s.UNSIGNED_BYTE&&(Z=s.RG8)),b===s.RG_INTEGER&&(W===s.UNSIGNED_BYTE&&(Z=s.RG8UI),W===s.UNSIGNED_SHORT&&(Z=s.RG16UI),W===s.UNSIGNED_INT&&(Z=s.RG32UI),W===s.BYTE&&(Z=s.RG8I),W===s.SHORT&&(Z=s.RG16I),W===s.INT&&(Z=s.RG32I)),b===s.RGB_INTEGER&&(W===s.UNSIGNED_BYTE&&(Z=s.RGB8UI),W===s.UNSIGNED_SHORT&&(Z=s.RGB16UI),W===s.UNSIGNED_INT&&(Z=s.RGB32UI),W===s.BYTE&&(Z=s.RGB8I),W===s.SHORT&&(Z=s.RGB16I),W===s.INT&&(Z=s.RGB32I)),b===s.RGBA_INTEGER&&(W===s.UNSIGNED_BYTE&&(Z=s.RGBA8UI),W===s.UNSIGNED_SHORT&&(Z=s.RGBA16UI),W===s.UNSIGNED_INT&&(Z=s.RGBA32UI),W===s.BYTE&&(Z=s.RGBA8I),W===s.SHORT&&(Z=s.RGBA16I),W===s.INT&&(Z=s.RGBA32I)),b===s.RGB&&W===s.UNSIGNED_INT_5_9_9_9_REV&&(Z=s.RGB9_E5),b===s.RGBA){const St=j?Vr:Jt.getTransfer(K);W===s.FLOAT&&(Z=s.RGBA32F),W===s.HALF_FLOAT&&(Z=s.RGBA16F),W===s.UNSIGNED_BYTE&&(Z=St===re?s.SRGB8_ALPHA8:s.RGBA8),W===s.UNSIGNED_SHORT_4_4_4_4&&(Z=s.RGBA4),W===s.UNSIGNED_SHORT_5_5_5_1&&(Z=s.RGB5_A1)}return(Z===s.R16F||Z===s.R32F||Z===s.RG16F||Z===s.RG32F||Z===s.RGBA16F||Z===s.RGBA32F)&&t.get("EXT_color_buffer_float"),Z}function x(A,b){let W;return A?b===null||b===wi||b===rs?W=s.DEPTH24_STENCIL8:b===wn?W=s.DEPTH32F_STENCIL8:b===zs&&(W=s.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===wi||b===rs?W=s.DEPTH_COMPONENT24:b===wn?W=s.DEPTH_COMPONENT32F:b===zs&&(W=s.DEPTH_COMPONENT16),W}function D(A,b){return m(A)===!0||A.isFramebufferTexture&&A.minFilter!==Je&&A.minFilter!==bn?Math.log2(Math.max(b.width,b.height))+1:A.mipmaps!==void 0&&A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?b.mipmaps.length:1}function E(A){const b=A.target;b.removeEventListener("dispose",E),P(b),b.isVideoTexture&&h.delete(b)}function T(A){const b=A.target;b.removeEventListener("dispose",T),M(b)}function P(A){const b=n.get(A);if(b.__webglInit===void 0)return;const W=A.source,K=d.get(W);if(K){const j=K[b.__cacheKey];j.usedTimes--,j.usedTimes===0&&S(A),Object.keys(K).length===0&&d.delete(W)}n.remove(A)}function S(A){const b=n.get(A);s.deleteTexture(b.__webglTexture);const W=A.source,K=d.get(W);delete K[b.__cacheKey],o.memory.textures--}function M(A){const b=n.get(A);if(A.depthTexture&&(A.depthTexture.dispose(),n.remove(A.depthTexture)),A.isWebGLCubeRenderTarget)for(let K=0;K<6;K++){if(Array.isArray(b.__webglFramebuffer[K]))for(let j=0;j<b.__webglFramebuffer[K].length;j++)s.deleteFramebuffer(b.__webglFramebuffer[K][j]);else s.deleteFramebuffer(b.__webglFramebuffer[K]);b.__webglDepthbuffer&&s.deleteRenderbuffer(b.__webglDepthbuffer[K])}else{if(Array.isArray(b.__webglFramebuffer))for(let K=0;K<b.__webglFramebuffer.length;K++)s.deleteFramebuffer(b.__webglFramebuffer[K]);else s.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&s.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&s.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let K=0;K<b.__webglColorRenderbuffer.length;K++)b.__webglColorRenderbuffer[K]&&s.deleteRenderbuffer(b.__webglColorRenderbuffer[K]);b.__webglDepthRenderbuffer&&s.deleteRenderbuffer(b.__webglDepthRenderbuffer)}const W=A.textures;for(let K=0,j=W.length;K<j;K++){const Z=n.get(W[K]);Z.__webglTexture&&(s.deleteTexture(Z.__webglTexture),o.memory.textures--),n.remove(W[K])}n.remove(A)}let L=0;function H(){L=0}function R(){const A=L;return A>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+A+" texture units while this GPU supports only "+i.maxTextures),L+=1,A}function U(A){const b=[];return b.push(A.wrapS),b.push(A.wrapT),b.push(A.wrapR||0),b.push(A.magFilter),b.push(A.minFilter),b.push(A.anisotropy),b.push(A.internalFormat),b.push(A.format),b.push(A.type),b.push(A.generateMipmaps),b.push(A.premultiplyAlpha),b.push(A.flipY),b.push(A.unpackAlignment),b.push(A.colorSpace),b.join()}function I(A,b){const W=n.get(A);if(A.isVideoTexture&&Lt(A),A.isRenderTargetTexture===!1&&A.version>0&&W.__version!==A.version){const K=A.image;if(K===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(K.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{$(W,A,b);return}}e.bindTexture(s.TEXTURE_2D,W.__webglTexture,s.TEXTURE0+b)}function z(A,b){const W=n.get(A);if(A.version>0&&W.__version!==A.version){$(W,A,b);return}e.bindTexture(s.TEXTURE_2D_ARRAY,W.__webglTexture,s.TEXTURE0+b)}function k(A,b){const W=n.get(A);if(A.version>0&&W.__version!==A.version){$(W,A,b);return}e.bindTexture(s.TEXTURE_3D,W.__webglTexture,s.TEXTURE0+b)}function G(A,b){const W=n.get(A);if(A.version>0&&W.__version!==A.version){tt(W,A,b);return}e.bindTexture(s.TEXTURE_CUBE_MAP,W.__webglTexture,s.TEXTURE0+b)}const Q={[Zo]:s.REPEAT,[xi]:s.CLAMP_TO_EDGE,[Ko]:s.MIRRORED_REPEAT},et={[Je]:s.NEAREST,[Tu]:s.NEAREST_MIPMAP_NEAREST,[Xs]:s.NEAREST_MIPMAP_LINEAR,[bn]:s.LINEAR,[Yr]:s.LINEAR_MIPMAP_NEAREST,[Mi]:s.LINEAR_MIPMAP_LINEAR},rt={[Pu]:s.NEVER,[zu]:s.ALWAYS,[Lu]:s.LESS,[hh]:s.LEQUAL,[Du]:s.EQUAL,[Nu]:s.GEQUAL,[Iu]:s.GREATER,[Uu]:s.NOTEQUAL};function vt(A,b){if(b.type===wn&&t.has("OES_texture_float_linear")===!1&&(b.magFilter===bn||b.magFilter===Yr||b.magFilter===Xs||b.magFilter===Mi||b.minFilter===bn||b.minFilter===Yr||b.minFilter===Xs||b.minFilter===Mi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(A,s.TEXTURE_WRAP_S,Q[b.wrapS]),s.texParameteri(A,s.TEXTURE_WRAP_T,Q[b.wrapT]),(A===s.TEXTURE_3D||A===s.TEXTURE_2D_ARRAY)&&s.texParameteri(A,s.TEXTURE_WRAP_R,Q[b.wrapR]),s.texParameteri(A,s.TEXTURE_MAG_FILTER,et[b.magFilter]),s.texParameteri(A,s.TEXTURE_MIN_FILTER,et[b.minFilter]),b.compareFunction&&(s.texParameteri(A,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(A,s.TEXTURE_COMPARE_FUNC,rt[b.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===Je||b.minFilter!==Xs&&b.minFilter!==Mi||b.type===wn&&t.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||n.get(b).__currentAnisotropy){const W=t.get("EXT_texture_filter_anisotropic");s.texParameterf(A,W.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,i.getMaxAnisotropy())),n.get(b).__currentAnisotropy=b.anisotropy}}}function zt(A,b){let W=!1;A.__webglInit===void 0&&(A.__webglInit=!0,b.addEventListener("dispose",E));const K=b.source;let j=d.get(K);j===void 0&&(j={},d.set(K,j));const Z=U(b);if(Z!==A.__cacheKey){j[Z]===void 0&&(j[Z]={texture:s.createTexture(),usedTimes:0},o.memory.textures++,W=!0),j[Z].usedTimes++;const St=j[A.__cacheKey];St!==void 0&&(j[A.__cacheKey].usedTimes--,St.usedTimes===0&&S(b)),A.__cacheKey=Z,A.__webglTexture=j[Z].texture}return W}function $(A,b,W){let K=s.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(K=s.TEXTURE_2D_ARRAY),b.isData3DTexture&&(K=s.TEXTURE_3D);const j=zt(A,b),Z=b.source;e.bindTexture(K,A.__webglTexture,s.TEXTURE0+W);const St=n.get(Z);if(Z.version!==St.__version||j===!0){e.activeTexture(s.TEXTURE0+W);const lt=Jt.getPrimaries(Jt.workingColorSpace),ft=b.colorSpace===Jn?null:Jt.getPrimaries(b.colorSpace),Kt=b.colorSpace===Jn||lt===ft?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,b.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,b.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Kt);let nt=_(b.image,!1,i.maxTextureSize);nt=he(b,nt);const pt=r.convert(b.format,b.colorSpace),Dt=r.convert(b.type);let Nt=y(b.internalFormat,pt,Dt,b.colorSpace,b.isVideoTexture);vt(K,b);let mt;const $t=b.mipmaps,Gt=b.isVideoTexture!==!0,ae=St.__version===void 0||j===!0,N=Z.dataReady,at=D(b,nt);if(b.isDepthTexture)Nt=x(b.format===os,b.type),ae&&(Gt?e.texStorage2D(s.TEXTURE_2D,1,Nt,nt.width,nt.height):e.texImage2D(s.TEXTURE_2D,0,Nt,nt.width,nt.height,0,pt,Dt,null));else if(b.isDataTexture)if($t.length>0){Gt&&ae&&e.texStorage2D(s.TEXTURE_2D,at,Nt,$t[0].width,$t[0].height);for(let q=0,J=$t.length;q<J;q++)mt=$t[q],Gt?N&&e.texSubImage2D(s.TEXTURE_2D,q,0,0,mt.width,mt.height,pt,Dt,mt.data):e.texImage2D(s.TEXTURE_2D,q,Nt,mt.width,mt.height,0,pt,Dt,mt.data);b.generateMipmaps=!1}else Gt?(ae&&e.texStorage2D(s.TEXTURE_2D,at,Nt,nt.width,nt.height),N&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,nt.width,nt.height,pt,Dt,nt.data)):e.texImage2D(s.TEXTURE_2D,0,Nt,nt.width,nt.height,0,pt,Dt,nt.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){Gt&&ae&&e.texStorage3D(s.TEXTURE_2D_ARRAY,at,Nt,$t[0].width,$t[0].height,nt.depth);for(let q=0,J=$t.length;q<J;q++)if(mt=$t[q],b.format!==pn)if(pt!==null)if(Gt){if(N)if(b.layerUpdates.size>0){const dt=oc(mt.width,mt.height,b.format,b.type);for(const ht of b.layerUpdates){const Ht=mt.data.subarray(ht*dt/mt.data.BYTES_PER_ELEMENT,(ht+1)*dt/mt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,q,0,0,ht,mt.width,mt.height,1,pt,Ht)}b.clearLayerUpdates()}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,q,0,0,0,mt.width,mt.height,nt.depth,pt,mt.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,q,Nt,mt.width,mt.height,nt.depth,0,mt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Gt?N&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,q,0,0,0,mt.width,mt.height,nt.depth,pt,Dt,mt.data):e.texImage3D(s.TEXTURE_2D_ARRAY,q,Nt,mt.width,mt.height,nt.depth,0,pt,Dt,mt.data)}else{Gt&&ae&&e.texStorage2D(s.TEXTURE_2D,at,Nt,$t[0].width,$t[0].height);for(let q=0,J=$t.length;q<J;q++)mt=$t[q],b.format!==pn?pt!==null?Gt?N&&e.compressedTexSubImage2D(s.TEXTURE_2D,q,0,0,mt.width,mt.height,pt,mt.data):e.compressedTexImage2D(s.TEXTURE_2D,q,Nt,mt.width,mt.height,0,mt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Gt?N&&e.texSubImage2D(s.TEXTURE_2D,q,0,0,mt.width,mt.height,pt,Dt,mt.data):e.texImage2D(s.TEXTURE_2D,q,Nt,mt.width,mt.height,0,pt,Dt,mt.data)}else if(b.isDataArrayTexture)if(Gt){if(ae&&e.texStorage3D(s.TEXTURE_2D_ARRAY,at,Nt,nt.width,nt.height,nt.depth),N)if(b.layerUpdates.size>0){const q=oc(nt.width,nt.height,b.format,b.type);for(const J of b.layerUpdates){const dt=nt.data.subarray(J*q/nt.data.BYTES_PER_ELEMENT,(J+1)*q/nt.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,J,nt.width,nt.height,1,pt,Dt,dt)}b.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,nt.width,nt.height,nt.depth,pt,Dt,nt.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,Nt,nt.width,nt.height,nt.depth,0,pt,Dt,nt.data);else if(b.isData3DTexture)Gt?(ae&&e.texStorage3D(s.TEXTURE_3D,at,Nt,nt.width,nt.height,nt.depth),N&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,nt.width,nt.height,nt.depth,pt,Dt,nt.data)):e.texImage3D(s.TEXTURE_3D,0,Nt,nt.width,nt.height,nt.depth,0,pt,Dt,nt.data);else if(b.isFramebufferTexture){if(ae)if(Gt)e.texStorage2D(s.TEXTURE_2D,at,Nt,nt.width,nt.height);else{let q=nt.width,J=nt.height;for(let dt=0;dt<at;dt++)e.texImage2D(s.TEXTURE_2D,dt,Nt,q,J,0,pt,Dt,null),q>>=1,J>>=1}}else if($t.length>0){if(Gt&&ae){const q=Rt($t[0]);e.texStorage2D(s.TEXTURE_2D,at,Nt,q.width,q.height)}for(let q=0,J=$t.length;q<J;q++)mt=$t[q],Gt?N&&e.texSubImage2D(s.TEXTURE_2D,q,0,0,pt,Dt,mt):e.texImage2D(s.TEXTURE_2D,q,Nt,pt,Dt,mt);b.generateMipmaps=!1}else if(Gt){if(ae){const q=Rt(nt);e.texStorage2D(s.TEXTURE_2D,at,Nt,q.width,q.height)}N&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,pt,Dt,nt)}else e.texImage2D(s.TEXTURE_2D,0,Nt,pt,Dt,nt);m(b)&&p(K),St.__version=Z.version,b.onUpdate&&b.onUpdate(b)}A.__version=b.version}function tt(A,b,W){if(b.image.length!==6)return;const K=zt(A,b),j=b.source;e.bindTexture(s.TEXTURE_CUBE_MAP,A.__webglTexture,s.TEXTURE0+W);const Z=n.get(j);if(j.version!==Z.__version||K===!0){e.activeTexture(s.TEXTURE0+W);const St=Jt.getPrimaries(Jt.workingColorSpace),lt=b.colorSpace===Jn?null:Jt.getPrimaries(b.colorSpace),ft=b.colorSpace===Jn||St===lt?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,b.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,b.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,ft);const Kt=b.isCompressedTexture||b.image[0].isCompressedTexture,nt=b.image[0]&&b.image[0].isDataTexture,pt=[];for(let J=0;J<6;J++)!Kt&&!nt?pt[J]=_(b.image[J],!0,i.maxCubemapSize):pt[J]=nt?b.image[J].image:b.image[J],pt[J]=he(b,pt[J]);const Dt=pt[0],Nt=r.convert(b.format,b.colorSpace),mt=r.convert(b.type),$t=y(b.internalFormat,Nt,mt,b.colorSpace),Gt=b.isVideoTexture!==!0,ae=Z.__version===void 0||K===!0,N=j.dataReady;let at=D(b,Dt);vt(s.TEXTURE_CUBE_MAP,b);let q;if(Kt){Gt&&ae&&e.texStorage2D(s.TEXTURE_CUBE_MAP,at,$t,Dt.width,Dt.height);for(let J=0;J<6;J++){q=pt[J].mipmaps;for(let dt=0;dt<q.length;dt++){const ht=q[dt];b.format!==pn?Nt!==null?Gt?N&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,dt,0,0,ht.width,ht.height,Nt,ht.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,dt,$t,ht.width,ht.height,0,ht.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Gt?N&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,dt,0,0,ht.width,ht.height,Nt,mt,ht.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,dt,$t,ht.width,ht.height,0,Nt,mt,ht.data)}}}else{if(q=b.mipmaps,Gt&&ae){q.length>0&&at++;const J=Rt(pt[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,at,$t,J.width,J.height)}for(let J=0;J<6;J++)if(nt){Gt?N&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,pt[J].width,pt[J].height,Nt,mt,pt[J].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,$t,pt[J].width,pt[J].height,0,Nt,mt,pt[J].data);for(let dt=0;dt<q.length;dt++){const Ht=q[dt].image[J].image;Gt?N&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,dt+1,0,0,Ht.width,Ht.height,Nt,mt,Ht.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,dt+1,$t,Ht.width,Ht.height,0,Nt,mt,Ht.data)}}else{Gt?N&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,Nt,mt,pt[J]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,$t,Nt,mt,pt[J]);for(let dt=0;dt<q.length;dt++){const ht=q[dt];Gt?N&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,dt+1,0,0,Nt,mt,ht.image[J]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,dt+1,$t,Nt,mt,ht.image[J])}}}m(b)&&p(s.TEXTURE_CUBE_MAP),Z.__version=j.version,b.onUpdate&&b.onUpdate(b)}A.__version=b.version}function gt(A,b,W,K,j,Z){const St=r.convert(W.format,W.colorSpace),lt=r.convert(W.type),ft=y(W.internalFormat,St,lt,W.colorSpace),Kt=n.get(b),nt=n.get(W);if(nt.__renderTarget=b,!Kt.__hasExternalTextures){const pt=Math.max(1,b.width>>Z),Dt=Math.max(1,b.height>>Z);j===s.TEXTURE_3D||j===s.TEXTURE_2D_ARRAY?e.texImage3D(j,Z,ft,pt,Dt,b.depth,0,St,lt,null):e.texImage2D(j,Z,ft,pt,Dt,0,St,lt,null)}e.bindFramebuffer(s.FRAMEBUFFER,A),qt(b)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,K,j,nt.__webglTexture,0,Yt(b)):(j===s.TEXTURE_2D||j>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&j<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,K,j,nt.__webglTexture,Z),e.bindFramebuffer(s.FRAMEBUFFER,null)}function st(A,b,W){if(s.bindRenderbuffer(s.RENDERBUFFER,A),b.depthBuffer){const K=b.depthTexture,j=K&&K.isDepthTexture?K.type:null,Z=x(b.stencilBuffer,j),St=b.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,lt=Yt(b);qt(b)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,lt,Z,b.width,b.height):W?s.renderbufferStorageMultisample(s.RENDERBUFFER,lt,Z,b.width,b.height):s.renderbufferStorage(s.RENDERBUFFER,Z,b.width,b.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,St,s.RENDERBUFFER,A)}else{const K=b.textures;for(let j=0;j<K.length;j++){const Z=K[j],St=r.convert(Z.format,Z.colorSpace),lt=r.convert(Z.type),ft=y(Z.internalFormat,St,lt,Z.colorSpace),Kt=Yt(b);W&&qt(b)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,Kt,ft,b.width,b.height):qt(b)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Kt,ft,b.width,b.height):s.renderbufferStorage(s.RENDERBUFFER,ft,b.width,b.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Pt(A,b){if(b&&b.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(s.FRAMEBUFFER,A),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const K=n.get(b.depthTexture);K.__renderTarget=b,(!K.__webglTexture||b.depthTexture.image.width!==b.width||b.depthTexture.image.height!==b.height)&&(b.depthTexture.image.width=b.width,b.depthTexture.image.height=b.height,b.depthTexture.needsUpdate=!0),I(b.depthTexture,0);const j=K.__webglTexture,Z=Yt(b);if(b.depthTexture.format===ts)qt(b)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,j,0,Z):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,j,0);else if(b.depthTexture.format===os)qt(b)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,j,0,Z):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,j,0);else throw new Error("Unknown depthTexture format")}function Ft(A){const b=n.get(A),W=A.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==A.depthTexture){const K=A.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),K){const j=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,K.removeEventListener("dispose",j)};K.addEventListener("dispose",j),b.__depthDisposeCallback=j}b.__boundDepthTexture=K}if(A.depthTexture&&!b.__autoAllocateDepthBuffer){if(W)throw new Error("target.depthTexture not supported in Cube render targets");Pt(b.__webglFramebuffer,A)}else if(W){b.__webglDepthbuffer=[];for(let K=0;K<6;K++)if(e.bindFramebuffer(s.FRAMEBUFFER,b.__webglFramebuffer[K]),b.__webglDepthbuffer[K]===void 0)b.__webglDepthbuffer[K]=s.createRenderbuffer(),st(b.__webglDepthbuffer[K],A,!1);else{const j=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Z=b.__webglDepthbuffer[K];s.bindRenderbuffer(s.RENDERBUFFER,Z),s.framebufferRenderbuffer(s.FRAMEBUFFER,j,s.RENDERBUFFER,Z)}}else if(e.bindFramebuffer(s.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=s.createRenderbuffer(),st(b.__webglDepthbuffer,A,!1);else{const K=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,j=b.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,j),s.framebufferRenderbuffer(s.FRAMEBUFFER,K,s.RENDERBUFFER,j)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function Bt(A,b,W){const K=n.get(A);b!==void 0&&gt(K.__webglFramebuffer,A,A.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),W!==void 0&&Ft(A)}function me(A){const b=A.texture,W=n.get(A),K=n.get(b);A.addEventListener("dispose",T);const j=A.textures,Z=A.isWebGLCubeRenderTarget===!0,St=j.length>1;if(St||(K.__webglTexture===void 0&&(K.__webglTexture=s.createTexture()),K.__version=b.version,o.memory.textures++),Z){W.__webglFramebuffer=[];for(let lt=0;lt<6;lt++)if(b.mipmaps&&b.mipmaps.length>0){W.__webglFramebuffer[lt]=[];for(let ft=0;ft<b.mipmaps.length;ft++)W.__webglFramebuffer[lt][ft]=s.createFramebuffer()}else W.__webglFramebuffer[lt]=s.createFramebuffer()}else{if(b.mipmaps&&b.mipmaps.length>0){W.__webglFramebuffer=[];for(let lt=0;lt<b.mipmaps.length;lt++)W.__webglFramebuffer[lt]=s.createFramebuffer()}else W.__webglFramebuffer=s.createFramebuffer();if(St)for(let lt=0,ft=j.length;lt<ft;lt++){const Kt=n.get(j[lt]);Kt.__webglTexture===void 0&&(Kt.__webglTexture=s.createTexture(),o.memory.textures++)}if(A.samples>0&&qt(A)===!1){W.__webglMultisampledFramebuffer=s.createFramebuffer(),W.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,W.__webglMultisampledFramebuffer);for(let lt=0;lt<j.length;lt++){const ft=j[lt];W.__webglColorRenderbuffer[lt]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,W.__webglColorRenderbuffer[lt]);const Kt=r.convert(ft.format,ft.colorSpace),nt=r.convert(ft.type),pt=y(ft.internalFormat,Kt,nt,ft.colorSpace,A.isXRRenderTarget===!0),Dt=Yt(A);s.renderbufferStorageMultisample(s.RENDERBUFFER,Dt,pt,A.width,A.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+lt,s.RENDERBUFFER,W.__webglColorRenderbuffer[lt])}s.bindRenderbuffer(s.RENDERBUFFER,null),A.depthBuffer&&(W.__webglDepthRenderbuffer=s.createRenderbuffer(),st(W.__webglDepthRenderbuffer,A,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(Z){e.bindTexture(s.TEXTURE_CUBE_MAP,K.__webglTexture),vt(s.TEXTURE_CUBE_MAP,b);for(let lt=0;lt<6;lt++)if(b.mipmaps&&b.mipmaps.length>0)for(let ft=0;ft<b.mipmaps.length;ft++)gt(W.__webglFramebuffer[lt][ft],A,b,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+lt,ft);else gt(W.__webglFramebuffer[lt],A,b,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0);m(b)&&p(s.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(St){for(let lt=0,ft=j.length;lt<ft;lt++){const Kt=j[lt],nt=n.get(Kt);e.bindTexture(s.TEXTURE_2D,nt.__webglTexture),vt(s.TEXTURE_2D,Kt),gt(W.__webglFramebuffer,A,Kt,s.COLOR_ATTACHMENT0+lt,s.TEXTURE_2D,0),m(Kt)&&p(s.TEXTURE_2D)}e.unbindTexture()}else{let lt=s.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(lt=A.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(lt,K.__webglTexture),vt(lt,b),b.mipmaps&&b.mipmaps.length>0)for(let ft=0;ft<b.mipmaps.length;ft++)gt(W.__webglFramebuffer[ft],A,b,s.COLOR_ATTACHMENT0,lt,ft);else gt(W.__webglFramebuffer,A,b,s.COLOR_ATTACHMENT0,lt,0);m(b)&&p(lt),e.unbindTexture()}A.depthBuffer&&Ft(A)}function Zt(A){const b=A.textures;for(let W=0,K=b.length;W<K;W++){const j=b[W];if(m(j)){const Z=v(A),St=n.get(j).__webglTexture;e.bindTexture(Z,St),p(Z),e.unbindTexture()}}}const ve=[],B=[];function Qe(A){if(A.samples>0){if(qt(A)===!1){const b=A.textures,W=A.width,K=A.height;let j=s.COLOR_BUFFER_BIT;const Z=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,St=n.get(A),lt=b.length>1;if(lt)for(let ft=0;ft<b.length;ft++)e.bindFramebuffer(s.FRAMEBUFFER,St.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,St.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,St.__webglMultisampledFramebuffer),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,St.__webglFramebuffer);for(let ft=0;ft<b.length;ft++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(j|=s.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(j|=s.STENCIL_BUFFER_BIT)),lt){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,St.__webglColorRenderbuffer[ft]);const Kt=n.get(b[ft]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,Kt,0)}s.blitFramebuffer(0,0,W,K,0,0,W,K,j,s.NEAREST),l===!0&&(ve.length=0,B.length=0,ve.push(s.COLOR_ATTACHMENT0+ft),A.depthBuffer&&A.resolveDepthBuffer===!1&&(ve.push(Z),B.push(Z),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,B)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,ve))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),lt)for(let ft=0;ft<b.length;ft++){e.bindFramebuffer(s.FRAMEBUFFER,St.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.RENDERBUFFER,St.__webglColorRenderbuffer[ft]);const Kt=n.get(b[ft]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,St.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.TEXTURE_2D,Kt,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,St.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.resolveDepthBuffer===!1&&l){const b=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[b])}}}function Yt(A){return Math.min(i.maxSamples,A.samples)}function qt(A){const b=n.get(A);return A.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function Lt(A){const b=o.render.frame;h.get(A)!==b&&(h.set(A,b),A.update())}function he(A,b){const W=A.colorSpace,K=A.format,j=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||W!==ls&&W!==Jn&&(Jt.getTransfer(W)===re?(K!==pn||j!==Bn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",W)),b}function Rt(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=R,this.resetTextureUnits=H,this.setTexture2D=I,this.setTexture2DArray=z,this.setTexture3D=k,this.setTextureCube=G,this.rebindTextures=Bt,this.setupRenderTarget=me,this.updateRenderTargetMipmap=Zt,this.updateMultisampleRenderTarget=Qe,this.setupDepthRenderbuffer=Ft,this.setupFrameBufferTexture=gt,this.useMultisampledRTT=qt}function V0(s,t){function e(n,i=Jn){let r;const o=Jt.getTransfer(i);if(n===Bn)return s.UNSIGNED_BYTE;if(n===Ia)return s.UNSIGNED_SHORT_4_4_4_4;if(n===Ua)return s.UNSIGNED_SHORT_5_5_5_1;if(n===nh)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===th)return s.BYTE;if(n===eh)return s.SHORT;if(n===zs)return s.UNSIGNED_SHORT;if(n===Da)return s.INT;if(n===wi)return s.UNSIGNED_INT;if(n===wn)return s.FLOAT;if(n===Bs)return s.HALF_FLOAT;if(n===ih)return s.ALPHA;if(n===sh)return s.RGB;if(n===pn)return s.RGBA;if(n===rh)return s.LUMINANCE;if(n===oh)return s.LUMINANCE_ALPHA;if(n===ts)return s.DEPTH_COMPONENT;if(n===os)return s.DEPTH_STENCIL;if(n===Na)return s.RED;if(n===za)return s.RED_INTEGER;if(n===ah)return s.RG;if(n===Fa)return s.RG_INTEGER;if(n===Oa)return s.RGBA_INTEGER;if(n===yr||n===Sr||n===br||n===wr)if(o===re)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===yr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Sr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===br)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===wr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===yr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Sr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===br)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===wr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Jo||n===jo||n===Qo||n===ta)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Jo)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===jo)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Qo)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ta)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===ea||n===na||n===ia)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===ea||n===na)return o===re?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===ia)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===sa||n===ra||n===oa||n===aa||n===la||n===ca||n===ha||n===ua||n===da||n===fa||n===pa||n===ma||n===ga||n===_a)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===sa)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===ra)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===oa)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===aa)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===la)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===ca)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===ha)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===ua)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===da)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===fa)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===pa)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ma)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===ga)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===_a)return o===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Er||n===va||n===xa)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Er)return o===re?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===va)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===xa)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===lh||n===Ma||n===ya||n===Sa)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Er)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Ma)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===ya)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Sa)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===rs?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}class G0 extends rn{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class xe extends Se{constructor(){super(),this.isGroup=!0,this.type="Group"}}const W0={type:"move"};class So{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new xe,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new xe,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new C,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new C),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new xe,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new C,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new C),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,o=null;const a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(const _ of t.hand.values()){const m=e.getJointPose(_,n),p=this._getHandJoint(c,_);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,g=.005;c.inputState.pinching&&d>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(a.matrix.fromArray(i.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,i.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(i.linearVelocity)):a.hasLinearVelocity=!1,i.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(i.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(W0)))}return a!==null&&(a.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new xe;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}const X0=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Y0=`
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

}`;class q0{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const i=new Ne,r=t.properties.get(i);r.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new ri({vertexShader:X0,fragmentShader:Y0,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Tt(new yi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class $0 extends cs{constructor(t,e){super();const n=this;let i=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,g=null;const _=new q0,m=e.getContextAttributes();let p=null,v=null;const y=[],x=[],D=new ct;let E=null;const T=new rn;T.viewport=new _e;const P=new rn;P.viewport=new _e;const S=[T,P],M=new G0;let L=null,H=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let tt=y[$];return tt===void 0&&(tt=new So,y[$]=tt),tt.getTargetRaySpace()},this.getControllerGrip=function($){let tt=y[$];return tt===void 0&&(tt=new So,y[$]=tt),tt.getGripSpace()},this.getHand=function($){let tt=y[$];return tt===void 0&&(tt=new So,y[$]=tt),tt.getHandSpace()};function R($){const tt=x.indexOf($.inputSource);if(tt===-1)return;const gt=y[tt];gt!==void 0&&(gt.update($.inputSource,$.frame,c||o),gt.dispatchEvent({type:$.type,data:$.inputSource}))}function U(){i.removeEventListener("select",R),i.removeEventListener("selectstart",R),i.removeEventListener("selectend",R),i.removeEventListener("squeeze",R),i.removeEventListener("squeezestart",R),i.removeEventListener("squeezeend",R),i.removeEventListener("end",U),i.removeEventListener("inputsourceschange",I);for(let $=0;$<y.length;$++){const tt=x[$];tt!==null&&(x[$]=null,y[$].disconnect(tt))}L=null,H=null,_.reset(),t.setRenderTarget(p),f=null,d=null,u=null,i=null,v=null,zt.stop(),n.isPresenting=!1,t.setPixelRatio(E),t.setSize(D.width,D.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function($){r=$,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){a=$,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function($){c=$},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return i},this.setSession=async function($){if(i=$,i!==null){if(p=t.getRenderTarget(),i.addEventListener("select",R),i.addEventListener("selectstart",R),i.addEventListener("selectend",R),i.addEventListener("squeeze",R),i.addEventListener("squeezestart",R),i.addEventListener("squeezeend",R),i.addEventListener("end",U),i.addEventListener("inputsourceschange",I),m.xrCompatible!==!0&&await e.makeXRCompatible(),E=t.getPixelRatio(),t.getSize(D),i.renderState.layers===void 0){const tt={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(i,e,tt),i.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),v=new Ei(f.framebufferWidth,f.framebufferHeight,{format:pn,type:Bn,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil})}else{let tt=null,gt=null,st=null;m.depth&&(st=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,tt=m.stencil?os:ts,gt=m.stencil?rs:wi);const Pt={colorFormat:e.RGBA8,depthFormat:st,scaleFactor:r};u=new XRWebGLBinding(i,e),d=u.createProjectionLayer(Pt),i.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),v=new Ei(d.textureWidth,d.textureHeight,{format:pn,type:Bn,depthTexture:new bh(d.textureWidth,d.textureHeight,gt,void 0,void 0,void 0,void 0,void 0,void 0,tt),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await i.requestReferenceSpace(a),zt.setContext(i),zt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function I($){for(let tt=0;tt<$.removed.length;tt++){const gt=$.removed[tt],st=x.indexOf(gt);st>=0&&(x[st]=null,y[st].disconnect(gt))}for(let tt=0;tt<$.added.length;tt++){const gt=$.added[tt];let st=x.indexOf(gt);if(st===-1){for(let Ft=0;Ft<y.length;Ft++)if(Ft>=x.length){x.push(gt),st=Ft;break}else if(x[Ft]===null){x[Ft]=gt,st=Ft;break}if(st===-1)break}const Pt=y[st];Pt&&Pt.connect(gt)}}const z=new C,k=new C;function G($,tt,gt){z.setFromMatrixPosition(tt.matrixWorld),k.setFromMatrixPosition(gt.matrixWorld);const st=z.distanceTo(k),Pt=tt.projectionMatrix.elements,Ft=gt.projectionMatrix.elements,Bt=Pt[14]/(Pt[10]-1),me=Pt[14]/(Pt[10]+1),Zt=(Pt[9]+1)/Pt[5],ve=(Pt[9]-1)/Pt[5],B=(Pt[8]-1)/Pt[0],Qe=(Ft[8]+1)/Ft[0],Yt=Bt*B,qt=Bt*Qe,Lt=st/(-B+Qe),he=Lt*-B;if(tt.matrixWorld.decompose($.position,$.quaternion,$.scale),$.translateX(he),$.translateZ(Lt),$.matrixWorld.compose($.position,$.quaternion,$.scale),$.matrixWorldInverse.copy($.matrixWorld).invert(),Pt[10]===-1)$.projectionMatrix.copy(tt.projectionMatrix),$.projectionMatrixInverse.copy(tt.projectionMatrixInverse);else{const Rt=Bt+Lt,A=me+Lt,b=Yt-he,W=qt+(st-he),K=Zt*me/A*Rt,j=ve*me/A*Rt;$.projectionMatrix.makePerspective(b,W,K,j,Rt,A),$.projectionMatrixInverse.copy($.projectionMatrix).invert()}}function Q($,tt){tt===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(tt.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(i===null)return;let tt=$.near,gt=$.far;_.texture!==null&&(_.depthNear>0&&(tt=_.depthNear),_.depthFar>0&&(gt=_.depthFar)),M.near=P.near=T.near=tt,M.far=P.far=T.far=gt,(L!==M.near||H!==M.far)&&(i.updateRenderState({depthNear:M.near,depthFar:M.far}),L=M.near,H=M.far),T.layers.mask=$.layers.mask|2,P.layers.mask=$.layers.mask|4,M.layers.mask=T.layers.mask|P.layers.mask;const st=$.parent,Pt=M.cameras;Q(M,st);for(let Ft=0;Ft<Pt.length;Ft++)Q(Pt[Ft],st);Pt.length===2?G(M,T,P):M.projectionMatrix.copy(T.projectionMatrix),et($,M,st)};function et($,tt,gt){gt===null?$.matrix.copy(tt.matrixWorld):($.matrix.copy(gt.matrixWorld),$.matrix.invert(),$.matrix.multiply(tt.matrixWorld)),$.matrix.decompose($.position,$.quaternion,$.scale),$.updateMatrixWorld(!0),$.projectionMatrix.copy(tt.projectionMatrix),$.projectionMatrixInverse.copy(tt.projectionMatrixInverse),$.isPerspectiveCamera&&($.fov=wa*2*Math.atan(1/$.projectionMatrix.elements[5]),$.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function($){l=$,d!==null&&(d.fixedFoveation=$),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=$)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(M)};let rt=null;function vt($,tt){if(h=tt.getViewerPose(c||o),g=tt,h!==null){const gt=h.views;f!==null&&(t.setRenderTargetFramebuffer(v,f.framebuffer),t.setRenderTarget(v));let st=!1;gt.length!==M.cameras.length&&(M.cameras.length=0,st=!0);for(let Ft=0;Ft<gt.length;Ft++){const Bt=gt[Ft];let me=null;if(f!==null)me=f.getViewport(Bt);else{const ve=u.getViewSubImage(d,Bt);me=ve.viewport,Ft===0&&(t.setRenderTargetTextures(v,ve.colorTexture,d.ignoreDepthValues?void 0:ve.depthStencilTexture),t.setRenderTarget(v))}let Zt=S[Ft];Zt===void 0&&(Zt=new rn,Zt.layers.enable(Ft),Zt.viewport=new _e,S[Ft]=Zt),Zt.matrix.fromArray(Bt.transform.matrix),Zt.matrix.decompose(Zt.position,Zt.quaternion,Zt.scale),Zt.projectionMatrix.fromArray(Bt.projectionMatrix),Zt.projectionMatrixInverse.copy(Zt.projectionMatrix).invert(),Zt.viewport.set(me.x,me.y,me.width,me.height),Ft===0&&(M.matrix.copy(Zt.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),st===!0&&M.cameras.push(Zt)}const Pt=i.enabledFeatures;if(Pt&&Pt.includes("depth-sensing")){const Ft=u.getDepthInformation(gt[0]);Ft&&Ft.isValid&&Ft.texture&&_.init(t,Ft,i.renderState)}}for(let gt=0;gt<y.length;gt++){const st=x[gt],Pt=y[gt];st!==null&&Pt!==void 0&&Pt.update(st,tt,c||o)}rt&&rt($,tt),tt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:tt}),g=null}const zt=new yh;zt.setAnimationLoop(vt),this.setAnimationLoop=function($){rt=$},this.dispose=function(){}}}const fi=new He,Z0=new se;function K0(s,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,vh(s)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function i(m,p,v,y,x){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),u(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p)):p.isMeshStandardMaterial?(r(m,p),d(m,p),p.isMeshPhysicalMaterial&&f(m,p,x)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),_(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(o(m,p),p.isLineDashedMaterial&&a(m,p)):p.isPointsMaterial?l(m,p,v,y):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===ke&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===ke&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const v=t.get(p),y=v.envMap,x=v.envMapRotation;y&&(m.envMap.value=y,fi.copy(x),fi.x*=-1,fi.y*=-1,fi.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(fi.y*=-1,fi.z*=-1),m.envMapRotation.value.setFromMatrix4(Z0.makeRotationFromEuler(fi)),m.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function o(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,v,y){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*v,m.scale.value=y*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function d(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,v){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===ke&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=v.texture,m.transmissionSamplerSize.value.set(v.width,v.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function _(m,p){const v=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(v.matrixWorld),m.nearDistance.value=v.shadow.camera.near,m.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function J0(s,t,e,n){let i={},r={},o=[];const a=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(v,y){const x=y.program;n.uniformBlockBinding(v,x)}function c(v,y){let x=i[v.id];x===void 0&&(g(v),x=h(v),i[v.id]=x,v.addEventListener("dispose",m));const D=y.program;n.updateUBOMapping(v,D);const E=t.render.frame;r[v.id]!==E&&(d(v),r[v.id]=E)}function h(v){const y=u();v.__bindingPointIndex=y;const x=s.createBuffer(),D=v.__size,E=v.usage;return s.bindBuffer(s.UNIFORM_BUFFER,x),s.bufferData(s.UNIFORM_BUFFER,D,E),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,y,x),x}function u(){for(let v=0;v<a;v++)if(o.indexOf(v)===-1)return o.push(v),v;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(v){const y=i[v.id],x=v.uniforms,D=v.__cache;s.bindBuffer(s.UNIFORM_BUFFER,y);for(let E=0,T=x.length;E<T;E++){const P=Array.isArray(x[E])?x[E]:[x[E]];for(let S=0,M=P.length;S<M;S++){const L=P[S];if(f(L,E,S,D)===!0){const H=L.__offset,R=Array.isArray(L.value)?L.value:[L.value];let U=0;for(let I=0;I<R.length;I++){const z=R[I],k=_(z);typeof z=="number"||typeof z=="boolean"?(L.__data[0]=z,s.bufferSubData(s.UNIFORM_BUFFER,H+U,L.__data)):z.isMatrix3?(L.__data[0]=z.elements[0],L.__data[1]=z.elements[1],L.__data[2]=z.elements[2],L.__data[3]=0,L.__data[4]=z.elements[3],L.__data[5]=z.elements[4],L.__data[6]=z.elements[5],L.__data[7]=0,L.__data[8]=z.elements[6],L.__data[9]=z.elements[7],L.__data[10]=z.elements[8],L.__data[11]=0):(z.toArray(L.__data,U),U+=k.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,H,L.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function f(v,y,x,D){const E=v.value,T=y+"_"+x;if(D[T]===void 0)return typeof E=="number"||typeof E=="boolean"?D[T]=E:D[T]=E.clone(),!0;{const P=D[T];if(typeof E=="number"||typeof E=="boolean"){if(P!==E)return D[T]=E,!0}else if(P.equals(E)===!1)return P.copy(E),!0}return!1}function g(v){const y=v.uniforms;let x=0;const D=16;for(let T=0,P=y.length;T<P;T++){const S=Array.isArray(y[T])?y[T]:[y[T]];for(let M=0,L=S.length;M<L;M++){const H=S[M],R=Array.isArray(H.value)?H.value:[H.value];for(let U=0,I=R.length;U<I;U++){const z=R[U],k=_(z),G=x%D,Q=G%k.boundary,et=G+Q;x+=Q,et!==0&&D-et<k.storage&&(x+=D-et),H.__data=new Float32Array(k.storage/Float32Array.BYTES_PER_ELEMENT),H.__offset=x,x+=k.storage}}}const E=x%D;return E>0&&(x+=D-E),v.__size=x,v.__cache={},this}function _(v){const y={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(y.boundary=4,y.storage=4):v.isVector2?(y.boundary=8,y.storage=8):v.isVector3||v.isColor?(y.boundary=16,y.storage=12):v.isVector4?(y.boundary=16,y.storage=16):v.isMatrix3?(y.boundary=48,y.storage=48):v.isMatrix4?(y.boundary=64,y.storage=64):v.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",v),y}function m(v){const y=v.target;y.removeEventListener("dispose",m);const x=o.indexOf(y.__bindingPointIndex);o.splice(x,1),s.deleteBuffer(i[y.id]),delete i[y.id],delete r[y.id]}function p(){for(const v in i)s.deleteBuffer(i[v]);o=[],i={},r={}}return{bind:l,update:c,dispose:p}}class j0{constructor(t={}){const{canvas:e=Ou(),context:n=null,depth:i=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:d=!1}=t;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=o;const g=new Uint32Array(4),_=new Int32Array(4);let m=null,p=null;const v=[],y=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Be,this.toneMapping=ei,this.toneMappingExposure=1;const x=this;let D=!1,E=0,T=0,P=null,S=-1,M=null;const L=new _e,H=new _e;let R=null;const U=new Et(0);let I=0,z=e.width,k=e.height,G=1,Q=null,et=null;const rt=new _e(0,0,z,k),vt=new _e(0,0,z,k);let zt=!1;const $=new Ba;let tt=!1,gt=!1;const st=new se,Pt=new se,Ft=new C,Bt=new _e,me={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Zt=!1;function ve(){return P===null?G:1}let B=n;function Qe(w,F){return e.getContext(w,F)}try{const w={alpha:!0,depth:i,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Pa}`),e.addEventListener("webglcontextlost",J,!1),e.addEventListener("webglcontextrestored",dt,!1),e.addEventListener("webglcontextcreationerror",ht,!1),B===null){const F="webgl2";if(B=Qe(F,w),B===null)throw Qe(F)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw console.error("THREE.WebGLRenderer: "+w.message),w}let Yt,qt,Lt,he,Rt,A,b,W,K,j,Z,St,lt,ft,Kt,nt,pt,Dt,Nt,mt,$t,Gt,ae,N;function at(){Yt=new im(B),Yt.init(),Gt=new V0(B,Yt),qt=new Jp(B,Yt,t,Gt),Lt=new B0(B,Yt),qt.reverseDepthBuffer&&d&&Lt.buffers.depth.setReversed(!0),he=new om(B),Rt=new w0,A=new H0(B,Yt,Lt,Rt,qt,Gt,he),b=new Qp(x),W=new nm(x),K=new dd(B),ae=new Zp(B,K),j=new sm(B,K,he,ae),Z=new lm(B,j,K,he),Nt=new am(B,qt,A),nt=new jp(Rt),St=new b0(x,b,W,Yt,qt,ae,nt),lt=new K0(x,Rt),ft=new T0,Kt=new D0(Yt),Dt=new $p(x,b,W,Lt,Z,f,l),pt=new F0(x,Z,qt),N=new J0(B,he,qt,Lt),mt=new Kp(B,Yt,he),$t=new rm(B,Yt,he),he.programs=St.programs,x.capabilities=qt,x.extensions=Yt,x.properties=Rt,x.renderLists=ft,x.shadowMap=pt,x.state=Lt,x.info=he}at();const q=new $0(x,B);this.xr=q,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){const w=Yt.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){const w=Yt.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return G},this.setPixelRatio=function(w){w!==void 0&&(G=w,this.setSize(z,k,!1))},this.getSize=function(w){return w.set(z,k)},this.setSize=function(w,F,X=!0){if(q.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}z=w,k=F,e.width=Math.floor(w*G),e.height=Math.floor(F*G),X===!0&&(e.style.width=w+"px",e.style.height=F+"px"),this.setViewport(0,0,w,F)},this.getDrawingBufferSize=function(w){return w.set(z*G,k*G).floor()},this.setDrawingBufferSize=function(w,F,X){z=w,k=F,G=X,e.width=Math.floor(w*X),e.height=Math.floor(F*X),this.setViewport(0,0,w,F)},this.getCurrentViewport=function(w){return w.copy(L)},this.getViewport=function(w){return w.copy(rt)},this.setViewport=function(w,F,X,Y){w.isVector4?rt.set(w.x,w.y,w.z,w.w):rt.set(w,F,X,Y),Lt.viewport(L.copy(rt).multiplyScalar(G).round())},this.getScissor=function(w){return w.copy(vt)},this.setScissor=function(w,F,X,Y){w.isVector4?vt.set(w.x,w.y,w.z,w.w):vt.set(w,F,X,Y),Lt.scissor(H.copy(vt).multiplyScalar(G).round())},this.getScissorTest=function(){return zt},this.setScissorTest=function(w){Lt.setScissorTest(zt=w)},this.setOpaqueSort=function(w){Q=w},this.setTransparentSort=function(w){et=w},this.getClearColor=function(w){return w.copy(Dt.getClearColor())},this.setClearColor=function(){Dt.setClearColor.apply(Dt,arguments)},this.getClearAlpha=function(){return Dt.getClearAlpha()},this.setClearAlpha=function(){Dt.setClearAlpha.apply(Dt,arguments)},this.clear=function(w=!0,F=!0,X=!0){let Y=0;if(w){let O=!1;if(P!==null){const it=P.texture.format;O=it===Oa||it===Fa||it===za}if(O){const it=P.texture.type,ut=it===Bn||it===wi||it===zs||it===rs||it===Ia||it===Ua,xt=Dt.getClearColor(),Mt=Dt.getClearAlpha(),Ot=xt.r,Vt=xt.g,yt=xt.b;ut?(g[0]=Ot,g[1]=Vt,g[2]=yt,g[3]=Mt,B.clearBufferuiv(B.COLOR,0,g)):(_[0]=Ot,_[1]=Vt,_[2]=yt,_[3]=Mt,B.clearBufferiv(B.COLOR,0,_))}else Y|=B.COLOR_BUFFER_BIT}F&&(Y|=B.DEPTH_BUFFER_BIT),X&&(Y|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),B.clear(Y)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",J,!1),e.removeEventListener("webglcontextrestored",dt,!1),e.removeEventListener("webglcontextcreationerror",ht,!1),ft.dispose(),Kt.dispose(),Rt.dispose(),b.dispose(),W.dispose(),Z.dispose(),ae.dispose(),N.dispose(),St.dispose(),q.dispose(),q.removeEventListener("sessionstart",il),q.removeEventListener("sessionend",sl),ai.stop()};function J(w){w.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),D=!0}function dt(){console.log("THREE.WebGLRenderer: Context Restored."),D=!1;const w=he.autoReset,F=pt.enabled,X=pt.autoUpdate,Y=pt.needsUpdate,O=pt.type;at(),he.autoReset=w,pt.enabled=F,pt.autoUpdate=X,pt.needsUpdate=Y,pt.type=O}function ht(w){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function Ht(w){const F=w.target;F.removeEventListener("dispose",Ht),ge(F)}function ge(w){Re(w),Rt.remove(w)}function Re(w){const F=Rt.get(w).programs;F!==void 0&&(F.forEach(function(X){St.releaseProgram(X)}),w.isShaderMaterial&&St.releaseShaderCache(w))}this.renderBufferDirect=function(w,F,X,Y,O,it){F===null&&(F=me);const ut=O.isMesh&&O.matrixWorld.determinant()<0,xt=Zh(w,F,X,Y,O);Lt.setMaterial(Y,ut);let Mt=X.index,Ot=1;if(Y.wireframe===!0){if(Mt=j.getWireframeAttribute(X),Mt===void 0)return;Ot=2}const Vt=X.drawRange,yt=X.attributes.position;let jt=Vt.start*Ot,le=(Vt.start+Vt.count)*Ot;it!==null&&(jt=Math.max(jt,it.start*Ot),le=Math.min(le,(it.start+it.count)*Ot)),Mt!==null?(jt=Math.max(jt,0),le=Math.min(le,Mt.count)):yt!=null&&(jt=Math.max(jt,0),le=Math.min(le,yt.count));const ue=le-jt;if(ue<0||ue===1/0)return;ae.setup(O,Y,xt,X,Mt);let Oe,Qt=mt;if(Mt!==null&&(Oe=K.get(Mt),Qt=$t,Qt.setIndex(Oe)),O.isMesh)Y.wireframe===!0?(Lt.setLineWidth(Y.wireframeLinewidth*ve()),Qt.setMode(B.LINES)):Qt.setMode(B.TRIANGLES);else if(O.isLine){let bt=Y.linewidth;bt===void 0&&(bt=1),Lt.setLineWidth(bt*ve()),O.isLineSegments?Qt.setMode(B.LINES):O.isLineLoop?Qt.setMode(B.LINE_LOOP):Qt.setMode(B.LINE_STRIP)}else O.isPoints?Qt.setMode(B.POINTS):O.isSprite&&Qt.setMode(B.TRIANGLES);if(O.isBatchedMesh)if(O._multiDrawInstances!==null)Qt.renderMultiDrawInstances(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount,O._multiDrawInstances);else if(Yt.get("WEBGL_multi_draw"))Qt.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{const bt=O._multiDrawStarts,Rn=O._multiDrawCounts,te=O._multiDrawCount,cn=Mt?K.get(Mt).bytesPerElement:1,Ai=Rt.get(Y).currentProgram.getUniforms();for(let Ve=0;Ve<te;Ve++)Ai.setValue(B,"_gl_DrawID",Ve),Qt.render(bt[Ve]/cn,Rn[Ve])}else if(O.isInstancedMesh)Qt.renderInstances(jt,ue,O.count);else if(X.isInstancedBufferGeometry){const bt=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,Rn=Math.min(X.instanceCount,bt);Qt.renderInstances(jt,ue,Rn)}else Qt.render(jt,ue)};function ne(w,F,X){w.transparent===!0&&w.side===Ie&&w.forceSinglePass===!1?(w.side=ke,w.needsUpdate=!0,Ws(w,F,X),w.side=si,w.needsUpdate=!0,Ws(w,F,X),w.side=Ie):Ws(w,F,X)}this.compile=function(w,F,X=null){X===null&&(X=w),p=Kt.get(X),p.init(F),y.push(p),X.traverseVisible(function(O){O.isLight&&O.layers.test(F.layers)&&(p.pushLight(O),O.castShadow&&p.pushShadow(O))}),w!==X&&w.traverseVisible(function(O){O.isLight&&O.layers.test(F.layers)&&(p.pushLight(O),O.castShadow&&p.pushShadow(O))}),p.setupLights();const Y=new Set;return w.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;const it=O.material;if(it)if(Array.isArray(it))for(let ut=0;ut<it.length;ut++){const xt=it[ut];ne(xt,X,O),Y.add(xt)}else ne(it,X,O),Y.add(it)}),y.pop(),p=null,Y},this.compileAsync=function(w,F,X=null){const Y=this.compile(w,F,X);return new Promise(O=>{function it(){if(Y.forEach(function(ut){Rt.get(ut).currentProgram.isReady()&&Y.delete(ut)}),Y.size===0){O(w);return}setTimeout(it,10)}Yt.get("KHR_parallel_shader_compile")!==null?it():setTimeout(it,10)})};let ln=null;function Cn(w){ln&&ln(w)}function il(){ai.stop()}function sl(){ai.start()}const ai=new yh;ai.setAnimationLoop(Cn),typeof self<"u"&&ai.setContext(self),this.setAnimationLoop=function(w){ln=w,q.setAnimationLoop(w),w===null?ai.stop():ai.start()},q.addEventListener("sessionstart",il),q.addEventListener("sessionend",sl),this.render=function(w,F){if(F!==void 0&&F.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(D===!0)return;if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),q.enabled===!0&&q.isPresenting===!0&&(q.cameraAutoUpdate===!0&&q.updateCamera(F),F=q.getCamera()),w.isScene===!0&&w.onBeforeRender(x,w,F,P),p=Kt.get(w,y.length),p.init(F),y.push(p),Pt.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),$.setFromProjectionMatrix(Pt),gt=this.localClippingEnabled,tt=nt.init(this.clippingPlanes,gt),m=ft.get(w,v.length),m.init(),v.push(m),q.enabled===!0&&q.isPresenting===!0){const it=x.xr.getDepthSensingMesh();it!==null&&Xr(it,F,-1/0,x.sortObjects)}Xr(w,F,0,x.sortObjects),m.finish(),x.sortObjects===!0&&m.sort(Q,et),Zt=q.enabled===!1||q.isPresenting===!1||q.hasDepthSensing()===!1,Zt&&Dt.addToRenderList(m,w),this.info.render.frame++,tt===!0&&nt.beginShadows();const X=p.state.shadowsArray;pt.render(X,w,F),tt===!0&&nt.endShadows(),this.info.autoReset===!0&&this.info.reset();const Y=m.opaque,O=m.transmissive;if(p.setupLights(),F.isArrayCamera){const it=F.cameras;if(O.length>0)for(let ut=0,xt=it.length;ut<xt;ut++){const Mt=it[ut];ol(Y,O,w,Mt)}Zt&&Dt.render(w);for(let ut=0,xt=it.length;ut<xt;ut++){const Mt=it[ut];rl(m,w,Mt,Mt.viewport)}}else O.length>0&&ol(Y,O,w,F),Zt&&Dt.render(w),rl(m,w,F);P!==null&&(A.updateMultisampleRenderTarget(P),A.updateRenderTargetMipmap(P)),w.isScene===!0&&w.onAfterRender(x,w,F),ae.resetDefaultState(),S=-1,M=null,y.pop(),y.length>0?(p=y[y.length-1],tt===!0&&nt.setGlobalState(x.clippingPlanes,p.state.camera)):p=null,v.pop(),v.length>0?m=v[v.length-1]:m=null};function Xr(w,F,X,Y){if(w.visible===!1)return;if(w.layers.test(F.layers)){if(w.isGroup)X=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(F);else if(w.isLight)p.pushLight(w),w.castShadow&&p.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||$.intersectsSprite(w)){Y&&Bt.setFromMatrixPosition(w.matrixWorld).applyMatrix4(Pt);const ut=Z.update(w),xt=w.material;xt.visible&&m.push(w,ut,xt,X,Bt.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||$.intersectsObject(w))){const ut=Z.update(w),xt=w.material;if(Y&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Bt.copy(w.boundingSphere.center)):(ut.boundingSphere===null&&ut.computeBoundingSphere(),Bt.copy(ut.boundingSphere.center)),Bt.applyMatrix4(w.matrixWorld).applyMatrix4(Pt)),Array.isArray(xt)){const Mt=ut.groups;for(let Ot=0,Vt=Mt.length;Ot<Vt;Ot++){const yt=Mt[Ot],jt=xt[yt.materialIndex];jt&&jt.visible&&m.push(w,ut,jt,X,Bt.z,yt)}}else xt.visible&&m.push(w,ut,xt,X,Bt.z,null)}}const it=w.children;for(let ut=0,xt=it.length;ut<xt;ut++)Xr(it[ut],F,X,Y)}function rl(w,F,X,Y){const O=w.opaque,it=w.transmissive,ut=w.transparent;p.setupLightsView(X),tt===!0&&nt.setGlobalState(x.clippingPlanes,X),Y&&Lt.viewport(L.copy(Y)),O.length>0&&Gs(O,F,X),it.length>0&&Gs(it,F,X),ut.length>0&&Gs(ut,F,X),Lt.buffers.depth.setTest(!0),Lt.buffers.depth.setMask(!0),Lt.buffers.color.setMask(!0),Lt.setPolygonOffset(!1)}function ol(w,F,X,Y){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[Y.id]===void 0&&(p.state.transmissionRenderTarget[Y.id]=new Ei(1,1,{generateMipmaps:!0,type:Yt.has("EXT_color_buffer_half_float")||Yt.has("EXT_color_buffer_float")?Bs:Bn,minFilter:Mi,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Jt.workingColorSpace}));const it=p.state.transmissionRenderTarget[Y.id],ut=Y.viewport||L;it.setSize(ut.z,ut.w);const xt=x.getRenderTarget();x.setRenderTarget(it),x.getClearColor(U),I=x.getClearAlpha(),I<1&&x.setClearColor(16777215,.5),x.clear(),Zt&&Dt.render(X);const Mt=x.toneMapping;x.toneMapping=ei;const Ot=Y.viewport;if(Y.viewport!==void 0&&(Y.viewport=void 0),p.setupLightsView(Y),tt===!0&&nt.setGlobalState(x.clippingPlanes,Y),Gs(w,X,Y),A.updateMultisampleRenderTarget(it),A.updateRenderTargetMipmap(it),Yt.has("WEBGL_multisampled_render_to_texture")===!1){let Vt=!1;for(let yt=0,jt=F.length;yt<jt;yt++){const le=F[yt],ue=le.object,Oe=le.geometry,Qt=le.material,bt=le.group;if(Qt.side===Ie&&ue.layers.test(Y.layers)){const Rn=Qt.side;Qt.side=ke,Qt.needsUpdate=!0,al(ue,X,Y,Oe,Qt,bt),Qt.side=Rn,Qt.needsUpdate=!0,Vt=!0}}Vt===!0&&(A.updateMultisampleRenderTarget(it),A.updateRenderTargetMipmap(it))}x.setRenderTarget(xt),x.setClearColor(U,I),Ot!==void 0&&(Y.viewport=Ot),x.toneMapping=Mt}function Gs(w,F,X){const Y=F.isScene===!0?F.overrideMaterial:null;for(let O=0,it=w.length;O<it;O++){const ut=w[O],xt=ut.object,Mt=ut.geometry,Ot=Y===null?ut.material:Y,Vt=ut.group;xt.layers.test(X.layers)&&al(xt,F,X,Mt,Ot,Vt)}}function al(w,F,X,Y,O,it){w.onBeforeRender(x,F,X,Y,O,it),w.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),O.onBeforeRender(x,F,X,Y,w,it),O.transparent===!0&&O.side===Ie&&O.forceSinglePass===!1?(O.side=ke,O.needsUpdate=!0,x.renderBufferDirect(X,F,Y,O,w,it),O.side=si,O.needsUpdate=!0,x.renderBufferDirect(X,F,Y,O,w,it),O.side=Ie):x.renderBufferDirect(X,F,Y,O,w,it),w.onAfterRender(x,F,X,Y,O,it)}function Ws(w,F,X){F.isScene!==!0&&(F=me);const Y=Rt.get(w),O=p.state.lights,it=p.state.shadowsArray,ut=O.state.version,xt=St.getParameters(w,O.state,it,F,X),Mt=St.getProgramCacheKey(xt);let Ot=Y.programs;Y.environment=w.isMeshStandardMaterial?F.environment:null,Y.fog=F.fog,Y.envMap=(w.isMeshStandardMaterial?W:b).get(w.envMap||Y.environment),Y.envMapRotation=Y.environment!==null&&w.envMap===null?F.environmentRotation:w.envMapRotation,Ot===void 0&&(w.addEventListener("dispose",Ht),Ot=new Map,Y.programs=Ot);let Vt=Ot.get(Mt);if(Vt!==void 0){if(Y.currentProgram===Vt&&Y.lightsStateVersion===ut)return cl(w,xt),Vt}else xt.uniforms=St.getUniforms(w),w.onBeforeCompile(xt,x),Vt=St.acquireProgram(xt,Mt),Ot.set(Mt,Vt),Y.uniforms=xt.uniforms;const yt=Y.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(yt.clippingPlanes=nt.uniform),cl(w,xt),Y.needsLights=Jh(w),Y.lightsStateVersion=ut,Y.needsLights&&(yt.ambientLightColor.value=O.state.ambient,yt.lightProbe.value=O.state.probe,yt.directionalLights.value=O.state.directional,yt.directionalLightShadows.value=O.state.directionalShadow,yt.spotLights.value=O.state.spot,yt.spotLightShadows.value=O.state.spotShadow,yt.rectAreaLights.value=O.state.rectArea,yt.ltc_1.value=O.state.rectAreaLTC1,yt.ltc_2.value=O.state.rectAreaLTC2,yt.pointLights.value=O.state.point,yt.pointLightShadows.value=O.state.pointShadow,yt.hemisphereLights.value=O.state.hemi,yt.directionalShadowMap.value=O.state.directionalShadowMap,yt.directionalShadowMatrix.value=O.state.directionalShadowMatrix,yt.spotShadowMap.value=O.state.spotShadowMap,yt.spotLightMatrix.value=O.state.spotLightMatrix,yt.spotLightMap.value=O.state.spotLightMap,yt.pointShadowMap.value=O.state.pointShadowMap,yt.pointShadowMatrix.value=O.state.pointShadowMatrix),Y.currentProgram=Vt,Y.uniformsList=null,Vt}function ll(w){if(w.uniformsList===null){const F=w.currentProgram.getUniforms();w.uniformsList=Tr.seqWithValue(F.seq,w.uniforms)}return w.uniformsList}function cl(w,F){const X=Rt.get(w);X.outputColorSpace=F.outputColorSpace,X.batching=F.batching,X.batchingColor=F.batchingColor,X.instancing=F.instancing,X.instancingColor=F.instancingColor,X.instancingMorph=F.instancingMorph,X.skinning=F.skinning,X.morphTargets=F.morphTargets,X.morphNormals=F.morphNormals,X.morphColors=F.morphColors,X.morphTargetsCount=F.morphTargetsCount,X.numClippingPlanes=F.numClippingPlanes,X.numIntersection=F.numClipIntersection,X.vertexAlphas=F.vertexAlphas,X.vertexTangents=F.vertexTangents,X.toneMapping=F.toneMapping}function Zh(w,F,X,Y,O){F.isScene!==!0&&(F=me),A.resetTextureUnits();const it=F.fog,ut=Y.isMeshStandardMaterial?F.environment:null,xt=P===null?x.outputColorSpace:P.isXRRenderTarget===!0?P.texture.colorSpace:ls,Mt=(Y.isMeshStandardMaterial?W:b).get(Y.envMap||ut),Ot=Y.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,Vt=!!X.attributes.tangent&&(!!Y.normalMap||Y.anisotropy>0),yt=!!X.morphAttributes.position,jt=!!X.morphAttributes.normal,le=!!X.morphAttributes.color;let ue=ei;Y.toneMapped&&(P===null||P.isXRRenderTarget===!0)&&(ue=x.toneMapping);const Oe=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,Qt=Oe!==void 0?Oe.length:0,bt=Rt.get(Y),Rn=p.state.lights;if(tt===!0&&(gt===!0||w!==M)){const tn=w===M&&Y.id===S;nt.setState(Y,w,tn)}let te=!1;Y.version===bt.__version?(bt.needsLights&&bt.lightsStateVersion!==Rn.state.version||bt.outputColorSpace!==xt||O.isBatchedMesh&&bt.batching===!1||!O.isBatchedMesh&&bt.batching===!0||O.isBatchedMesh&&bt.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&bt.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&bt.instancing===!1||!O.isInstancedMesh&&bt.instancing===!0||O.isSkinnedMesh&&bt.skinning===!1||!O.isSkinnedMesh&&bt.skinning===!0||O.isInstancedMesh&&bt.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&bt.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&bt.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&bt.instancingMorph===!1&&O.morphTexture!==null||bt.envMap!==Mt||Y.fog===!0&&bt.fog!==it||bt.numClippingPlanes!==void 0&&(bt.numClippingPlanes!==nt.numPlanes||bt.numIntersection!==nt.numIntersection)||bt.vertexAlphas!==Ot||bt.vertexTangents!==Vt||bt.morphTargets!==yt||bt.morphNormals!==jt||bt.morphColors!==le||bt.toneMapping!==ue||bt.morphTargetsCount!==Qt)&&(te=!0):(te=!0,bt.__version=Y.version);let cn=bt.currentProgram;te===!0&&(cn=Ws(Y,F,O));let Ai=!1,Ve=!1,ds=!1;const de=cn.getUniforms(),xn=bt.uniforms;if(Lt.useProgram(cn.program)&&(Ai=!0,Ve=!0,ds=!0),Y.id!==S&&(S=Y.id,Ve=!0),Ai||M!==w){Lt.buffers.depth.getReversed()?(st.copy(w.projectionMatrix),ku(st),Hu(st),de.setValue(B,"projectionMatrix",st)):de.setValue(B,"projectionMatrix",w.projectionMatrix),de.setValue(B,"viewMatrix",w.matrixWorldInverse);const kn=de.map.cameraPosition;kn!==void 0&&kn.setValue(B,Ft.setFromMatrixPosition(w.matrixWorld)),qt.logarithmicDepthBuffer&&de.setValue(B,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(Y.isMeshPhongMaterial||Y.isMeshToonMaterial||Y.isMeshLambertMaterial||Y.isMeshBasicMaterial||Y.isMeshStandardMaterial||Y.isShaderMaterial)&&de.setValue(B,"isOrthographic",w.isOrthographicCamera===!0),M!==w&&(M=w,Ve=!0,ds=!0)}if(O.isSkinnedMesh){de.setOptional(B,O,"bindMatrix"),de.setOptional(B,O,"bindMatrixInverse");const tn=O.skeleton;tn&&(tn.boneTexture===null&&tn.computeBoneTexture(),de.setValue(B,"boneTexture",tn.boneTexture,A))}O.isBatchedMesh&&(de.setOptional(B,O,"batchingTexture"),de.setValue(B,"batchingTexture",O._matricesTexture,A),de.setOptional(B,O,"batchingIdTexture"),de.setValue(B,"batchingIdTexture",O._indirectTexture,A),de.setOptional(B,O,"batchingColorTexture"),O._colorsTexture!==null&&de.setValue(B,"batchingColorTexture",O._colorsTexture,A));const fs=X.morphAttributes;if((fs.position!==void 0||fs.normal!==void 0||fs.color!==void 0)&&Nt.update(O,X,cn),(Ve||bt.receiveShadow!==O.receiveShadow)&&(bt.receiveShadow=O.receiveShadow,de.setValue(B,"receiveShadow",O.receiveShadow)),Y.isMeshGouraudMaterial&&Y.envMap!==null&&(xn.envMap.value=Mt,xn.flipEnvMap.value=Mt.isCubeTexture&&Mt.isRenderTargetTexture===!1?-1:1),Y.isMeshStandardMaterial&&Y.envMap===null&&F.environment!==null&&(xn.envMapIntensity.value=F.environmentIntensity),Ve&&(de.setValue(B,"toneMappingExposure",x.toneMappingExposure),bt.needsLights&&Kh(xn,ds),it&&Y.fog===!0&&lt.refreshFogUniforms(xn,it),lt.refreshMaterialUniforms(xn,Y,G,k,p.state.transmissionRenderTarget[w.id]),Tr.upload(B,ll(bt),xn,A)),Y.isShaderMaterial&&Y.uniformsNeedUpdate===!0&&(Tr.upload(B,ll(bt),xn,A),Y.uniformsNeedUpdate=!1),Y.isSpriteMaterial&&de.setValue(B,"center",O.center),de.setValue(B,"modelViewMatrix",O.modelViewMatrix),de.setValue(B,"normalMatrix",O.normalMatrix),de.setValue(B,"modelMatrix",O.matrixWorld),Y.isShaderMaterial||Y.isRawShaderMaterial){const tn=Y.uniformsGroups;for(let kn=0,Hn=tn.length;kn<Hn;kn++){const hl=tn[kn];N.update(hl,cn),N.bind(hl,cn)}}return cn}function Kh(w,F){w.ambientLightColor.needsUpdate=F,w.lightProbe.needsUpdate=F,w.directionalLights.needsUpdate=F,w.directionalLightShadows.needsUpdate=F,w.pointLights.needsUpdate=F,w.pointLightShadows.needsUpdate=F,w.spotLights.needsUpdate=F,w.spotLightShadows.needsUpdate=F,w.rectAreaLights.needsUpdate=F,w.hemisphereLights.needsUpdate=F}function Jh(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return E},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return P},this.setRenderTargetTextures=function(w,F,X){Rt.get(w.texture).__webglTexture=F,Rt.get(w.depthTexture).__webglTexture=X;const Y=Rt.get(w);Y.__hasExternalTextures=!0,Y.__autoAllocateDepthBuffer=X===void 0,Y.__autoAllocateDepthBuffer||Yt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),Y.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(w,F){const X=Rt.get(w);X.__webglFramebuffer=F,X.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(w,F=0,X=0){P=w,E=F,T=X;let Y=!0,O=null,it=!1,ut=!1;if(w){const Mt=Rt.get(w);if(Mt.__useDefaultFramebuffer!==void 0)Lt.bindFramebuffer(B.FRAMEBUFFER,null),Y=!1;else if(Mt.__webglFramebuffer===void 0)A.setupRenderTarget(w);else if(Mt.__hasExternalTextures)A.rebindTextures(w,Rt.get(w.texture).__webglTexture,Rt.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){const yt=w.depthTexture;if(Mt.__boundDepthTexture!==yt){if(yt!==null&&Rt.has(yt)&&(w.width!==yt.image.width||w.height!==yt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");A.setupDepthRenderbuffer(w)}}const Ot=w.texture;(Ot.isData3DTexture||Ot.isDataArrayTexture||Ot.isCompressedArrayTexture)&&(ut=!0);const Vt=Rt.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Vt[F])?O=Vt[F][X]:O=Vt[F],it=!0):w.samples>0&&A.useMultisampledRTT(w)===!1?O=Rt.get(w).__webglMultisampledFramebuffer:Array.isArray(Vt)?O=Vt[X]:O=Vt,L.copy(w.viewport),H.copy(w.scissor),R=w.scissorTest}else L.copy(rt).multiplyScalar(G).floor(),H.copy(vt).multiplyScalar(G).floor(),R=zt;if(Lt.bindFramebuffer(B.FRAMEBUFFER,O)&&Y&&Lt.drawBuffers(w,O),Lt.viewport(L),Lt.scissor(H),Lt.setScissorTest(R),it){const Mt=Rt.get(w.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+F,Mt.__webglTexture,X)}else if(ut){const Mt=Rt.get(w.texture),Ot=F||0;B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,Mt.__webglTexture,X||0,Ot)}S=-1},this.readRenderTargetPixels=function(w,F,X,Y,O,it,ut){if(!(w&&w.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let xt=Rt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&ut!==void 0&&(xt=xt[ut]),xt){Lt.bindFramebuffer(B.FRAMEBUFFER,xt);try{const Mt=w.texture,Ot=Mt.format,Vt=Mt.type;if(!qt.textureFormatReadable(Ot)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!qt.textureTypeReadable(Vt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=w.width-Y&&X>=0&&X<=w.height-O&&B.readPixels(F,X,Y,O,Gt.convert(Ot),Gt.convert(Vt),it)}finally{const Mt=P!==null?Rt.get(P).__webglFramebuffer:null;Lt.bindFramebuffer(B.FRAMEBUFFER,Mt)}}},this.readRenderTargetPixelsAsync=async function(w,F,X,Y,O,it,ut){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let xt=Rt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&ut!==void 0&&(xt=xt[ut]),xt){const Mt=w.texture,Ot=Mt.format,Vt=Mt.type;if(!qt.textureFormatReadable(Ot))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!qt.textureTypeReadable(Vt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(F>=0&&F<=w.width-Y&&X>=0&&X<=w.height-O){Lt.bindFramebuffer(B.FRAMEBUFFER,xt);const yt=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,yt),B.bufferData(B.PIXEL_PACK_BUFFER,it.byteLength,B.STREAM_READ),B.readPixels(F,X,Y,O,Gt.convert(Ot),Gt.convert(Vt),0);const jt=P!==null?Rt.get(P).__webglFramebuffer:null;Lt.bindFramebuffer(B.FRAMEBUFFER,jt);const le=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await Bu(B,le,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,yt),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,it),B.deleteBuffer(yt),B.deleteSync(le),it}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(w,F=null,X=0){w.isTexture!==!0&&(Ts("WebGLRenderer: copyFramebufferToTexture function signature has changed."),F=arguments[0]||null,w=arguments[1]);const Y=Math.pow(2,-X),O=Math.floor(w.image.width*Y),it=Math.floor(w.image.height*Y),ut=F!==null?F.x:0,xt=F!==null?F.y:0;A.setTexture2D(w,0),B.copyTexSubImage2D(B.TEXTURE_2D,X,0,0,ut,xt,O,it),Lt.unbindTexture()},this.copyTextureToTexture=function(w,F,X=null,Y=null,O=0){w.isTexture!==!0&&(Ts("WebGLRenderer: copyTextureToTexture function signature has changed."),Y=arguments[0]||null,w=arguments[1],F=arguments[2],O=arguments[3]||0,X=null);let it,ut,xt,Mt,Ot,Vt,yt,jt,le;const ue=w.isCompressedTexture?w.mipmaps[O]:w.image;X!==null?(it=X.max.x-X.min.x,ut=X.max.y-X.min.y,xt=X.isBox3?X.max.z-X.min.z:1,Mt=X.min.x,Ot=X.min.y,Vt=X.isBox3?X.min.z:0):(it=ue.width,ut=ue.height,xt=ue.depth||1,Mt=0,Ot=0,Vt=0),Y!==null?(yt=Y.x,jt=Y.y,le=Y.z):(yt=0,jt=0,le=0);const Oe=Gt.convert(F.format),Qt=Gt.convert(F.type);let bt;F.isData3DTexture?(A.setTexture3D(F,0),bt=B.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(A.setTexture2DArray(F,0),bt=B.TEXTURE_2D_ARRAY):(A.setTexture2D(F,0),bt=B.TEXTURE_2D),B.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,F.flipY),B.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),B.pixelStorei(B.UNPACK_ALIGNMENT,F.unpackAlignment);const Rn=B.getParameter(B.UNPACK_ROW_LENGTH),te=B.getParameter(B.UNPACK_IMAGE_HEIGHT),cn=B.getParameter(B.UNPACK_SKIP_PIXELS),Ai=B.getParameter(B.UNPACK_SKIP_ROWS),Ve=B.getParameter(B.UNPACK_SKIP_IMAGES);B.pixelStorei(B.UNPACK_ROW_LENGTH,ue.width),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,ue.height),B.pixelStorei(B.UNPACK_SKIP_PIXELS,Mt),B.pixelStorei(B.UNPACK_SKIP_ROWS,Ot),B.pixelStorei(B.UNPACK_SKIP_IMAGES,Vt);const ds=w.isDataArrayTexture||w.isData3DTexture,de=F.isDataArrayTexture||F.isData3DTexture;if(w.isRenderTargetTexture||w.isDepthTexture){const xn=Rt.get(w),fs=Rt.get(F),tn=Rt.get(xn.__renderTarget),kn=Rt.get(fs.__renderTarget);Lt.bindFramebuffer(B.READ_FRAMEBUFFER,tn.__webglFramebuffer),Lt.bindFramebuffer(B.DRAW_FRAMEBUFFER,kn.__webglFramebuffer);for(let Hn=0;Hn<xt;Hn++)ds&&B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Rt.get(w).__webglTexture,O,Vt+Hn),w.isDepthTexture?(de&&B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Rt.get(F).__webglTexture,O,le+Hn),B.blitFramebuffer(Mt,Ot,it,ut,yt,jt,it,ut,B.DEPTH_BUFFER_BIT,B.NEAREST)):de?B.copyTexSubImage3D(bt,O,yt,jt,le+Hn,Mt,Ot,it,ut):B.copyTexSubImage2D(bt,O,yt,jt,le+Hn,Mt,Ot,it,ut);Lt.bindFramebuffer(B.READ_FRAMEBUFFER,null),Lt.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else de?w.isDataTexture||w.isData3DTexture?B.texSubImage3D(bt,O,yt,jt,le,it,ut,xt,Oe,Qt,ue.data):F.isCompressedArrayTexture?B.compressedTexSubImage3D(bt,O,yt,jt,le,it,ut,xt,Oe,ue.data):B.texSubImage3D(bt,O,yt,jt,le,it,ut,xt,Oe,Qt,ue):w.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,O,yt,jt,it,ut,Oe,Qt,ue.data):w.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,O,yt,jt,ue.width,ue.height,Oe,ue.data):B.texSubImage2D(B.TEXTURE_2D,O,yt,jt,it,ut,Oe,Qt,ue);B.pixelStorei(B.UNPACK_ROW_LENGTH,Rn),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,te),B.pixelStorei(B.UNPACK_SKIP_PIXELS,cn),B.pixelStorei(B.UNPACK_SKIP_ROWS,Ai),B.pixelStorei(B.UNPACK_SKIP_IMAGES,Ve),O===0&&F.generateMipmaps&&B.generateMipmap(bt),Lt.unbindTexture()},this.copyTextureToTexture3D=function(w,F,X=null,Y=null,O=0){return w.isTexture!==!0&&(Ts("WebGLRenderer: copyTextureToTexture3D function signature has changed."),X=arguments[0]||null,Y=arguments[1]||null,w=arguments[2],F=arguments[3],O=arguments[4]||0),Ts('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(w,F,X,Y,O)},this.initRenderTarget=function(w){Rt.get(w).__webglFramebuffer===void 0&&A.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?A.setTextureCube(w,0):w.isData3DTexture?A.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?A.setTexture2DArray(w,0):A.setTexture2D(w,0),Lt.unbindTexture()},this.resetState=function(){E=0,T=0,P=null,Lt.reset(),ae.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Fn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=Jt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Jt._getUnpackColorSpace()}}class Ha{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new Et(t),this.near=e,this.far=n}clone(){return new Ha(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class Q0 extends Se{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new He,this.environmentIntensity=1,this.environmentRotation=new He,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class tg{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=ba,this.updateRanges=[],this.version=0,this.uuid=ni()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let i=0,r=this.stride;i<r;i++)this.array[t+i]=e.array[n+i];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ni()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ni()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const ze=new C;class Dr{constructor(t,e,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)ze.fromBufferAttribute(this,e),ze.applyMatrix4(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ze.fromBufferAttribute(this,e),ze.applyNormalMatrix(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ze.fromBufferAttribute(this,e),ze.transformDirection(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=yn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=oe(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=oe(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=oe(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=oe(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=oe(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=yn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=yn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=yn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=yn(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=oe(e,this.array),n=oe(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=oe(e,this.array),n=oe(n,this.array),i=oe(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=oe(e,this.array),n=oe(n,this.array),i=oe(i,this.array),r=oe(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return new je(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new Dr(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class Ir extends hs{static get type(){return"SpriteMaterial"}constructor(t){super(),this.isSpriteMaterial=!0,this.color=new Et(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let Vi;const vs=new C,Gi=new C,Wi=new C,Xi=new ct,xs=new ct,Ch=new se,dr=new C,Ms=new C,fr=new C,ac=new ct,bo=new ct,lc=new ct;class Rh extends Se{constructor(t=new Ir){if(super(),this.isSprite=!0,this.type="Sprite",Vi===void 0){Vi=new be;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new tg(e,5);Vi.setIndex([0,1,2,0,2,3]),Vi.setAttribute("position",new Dr(n,3,0,!1)),Vi.setAttribute("uv",new Dr(n,2,3,!1))}this.geometry=Vi,this.material=t,this.center=new ct(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Gi.setFromMatrixScale(this.matrixWorld),Ch.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Wi.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Gi.multiplyScalar(-Wi.z);const n=this.material.rotation;let i,r;n!==0&&(r=Math.cos(n),i=Math.sin(n));const o=this.center;pr(dr.set(-.5,-.5,0),Wi,o,Gi,i,r),pr(Ms.set(.5,-.5,0),Wi,o,Gi,i,r),pr(fr.set(.5,.5,0),Wi,o,Gi,i,r),ac.set(0,0),bo.set(1,0),lc.set(1,1);let a=t.ray.intersectTriangle(dr,Ms,fr,!1,vs);if(a===null&&(pr(Ms.set(-.5,.5,0),Wi,o,Gi,i,r),bo.set(0,1),a=t.ray.intersectTriangle(dr,fr,Ms,!1,vs),a===null))return;const l=t.ray.origin.distanceTo(vs);l<t.near||l>t.far||e.push({distance:l,point:vs.clone(),uv:on.getInterpolation(vs,dr,Ms,fr,ac,bo,lc,new ct),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}}function pr(s,t,e,n,i,r){Xi.subVectors(s,e).addScalar(.5).multiply(n),i!==void 0?(xs.x=r*Xi.x-i*Xi.y,xs.y=i*Xi.x+r*Xi.y):xs.copy(Xi),s.copy(t),s.x+=xs.x,s.y+=xs.y,s.applyMatrix4(Ch)}class eg extends Ne{constructor(t=null,e=1,n=1,i,r,o,a,l,c=Je,h=Je,u,d){super(null,o,a,l,c,h,i,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class cc extends je{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Yi=new se,hc=new se,mr=[],uc=new Ti,ng=new se,ys=new Tt,Ss=new ks;class wo extends Tt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new cc(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,ng)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Ti),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Yi),uc.copy(t.boundingBox).applyMatrix4(Yi),this.boundingBox.union(uc)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new ks),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Yi),Ss.copy(t.boundingSphere).applyMatrix4(Yi),this.boundingSphere.union(Ss)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=i[o+a]}raycast(t,e){const n=this.matrixWorld,i=this.count;if(ys.geometry=this.geometry,ys.material=this.material,ys.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ss.copy(this.boundingSphere),Ss.applyMatrix4(n),t.ray.intersectsSphere(Ss)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Yi),hc.multiplyMatrices(n,Yi),ys.matrixWorld=hc,ys.raycast(t,mr);for(let o=0,a=mr.length;o<a;o++){const l=mr[o];l.instanceId=r,l.object=this,e.push(l)}mr.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new cc(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new eg(new Float32Array(i*this.count),i,this.count,Na,wn));const r=this.morphTexture.source.data.data;let o=0;for(let c=0;c<n.length;c++)o+=n[c];const a=this.geometry.morphTargetsRelative?1:1-o,l=i*t;r[l]=a,r.set(n,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}}class Ph extends Ne{constructor(t,e,n,i,r,o,a,l,c){super(t,e,n,i,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class An{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,i=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(i),e.push(r),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){const n=this.getLengths();let i=0;const r=n.length;let o;e?o=e:o=t*n[r-1];let a=0,l=r-1,c;for(;a<=l;)if(i=Math.floor(a+(l-a)/2),c=n[i]-o,c<0)a=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===o)return i/(r-1);const h=n[i],d=n[i+1]-h,f=(o-h)/d;return(i+f)/(r-1)}getTangent(t,e){let i=t-1e-4,r=t+1e-4;i<0&&(i=0),r>1&&(r=1);const o=this.getPoint(i),a=this.getPoint(r),l=e||(o.isVector2?new ct:new C);return l.copy(a).sub(o).normalize(),l}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){const n=new C,i=[],r=[],o=[],a=new C,l=new se;for(let f=0;f<=t;f++){const g=f/t;i[f]=this.getTangentAt(g,new C)}r[0]=new C,o[0]=new C;let c=Number.MAX_VALUE;const h=Math.abs(i[0].x),u=Math.abs(i[0].y),d=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),a.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],a),o[0].crossVectors(i[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(i[f-1],i[f]),a.length()>Number.EPSILON){a.normalize();const g=Math.acos(Ae(i[f-1].dot(i[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(a,g))}o[f].crossVectors(i[f],r[f])}if(e===!0){let f=Math.acos(Ae(r[0].dot(r[t]),-1,1));f/=t,i[0].dot(a.crossVectors(r[0],r[t]))>0&&(f=-f);for(let g=1;g<=t;g++)r[g].applyMatrix4(l.makeRotationAxis(i[g],f*g)),o[g].crossVectors(i[g],r[g])}return{tangents:i,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class Va extends An{constructor(t=0,e=0,n=1,i=1,r=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(t,e=new ct){const n=e,i=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(o?r=0:r=i),this.aClockwise===!0&&!o&&(r===i?r=-i:r=r-i);const a=this.aStartAngle+t*r;let l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class ig extends Va{constructor(t,e,n,i,r,o){super(t,e,n,n,i,r,o),this.isArcCurve=!0,this.type="ArcCurve"}}function Ga(){let s=0,t=0,e=0,n=0;function i(r,o,a,l){s=r,t=a,e=-3*r+3*o-2*a-l,n=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){i(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,u){let d=(o-r)/c-(a-r)/(c+h)+(a-o)/h,f=(a-o)/h-(l-o)/(h+u)+(l-a)/u;d*=h,f*=h,i(o,a,d,f)},calc:function(r){const o=r*r,a=o*r;return s+t*r+e*o+n*a}}}const gr=new C,Eo=new Ga,To=new Ga,Ao=new Ga;class sg extends An{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new C){const n=e,i=this.points,r=i.length,o=(r-(this.closed?0:1))*t;let a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,h;this.closed||a>0?c=i[(a-1)%r]:(gr.subVectors(i[0],i[1]).add(i[0]),c=gr);const u=i[a%r],d=i[(a+1)%r];if(this.closed||a+2<r?h=i[(a+2)%r]:(gr.subVectors(i[r-1],i[r-2]).add(i[r-1]),h=gr),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let g=Math.pow(c.distanceToSquared(u),f),_=Math.pow(u.distanceToSquared(d),f),m=Math.pow(d.distanceToSquared(h),f);_<1e-4&&(_=1),g<1e-4&&(g=_),m<1e-4&&(m=_),Eo.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,g,_,m),To.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,g,_,m),Ao.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,g,_,m)}else this.curveType==="catmullrom"&&(Eo.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),To.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),Ao.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(Eo.calc(l),To.calc(l),Ao.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new C().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function dc(s,t,e,n,i){const r=(n-t)*.5,o=(i-e)*.5,a=s*s,l=s*a;return(2*e-2*n+r+o)*l+(-3*e+3*n-2*r-o)*a+r*s+e}function rg(s,t){const e=1-s;return e*e*t}function og(s,t){return 2*(1-s)*s*t}function ag(s,t){return s*s*t}function Ps(s,t,e,n){return rg(s,t)+og(s,e)+ag(s,n)}function lg(s,t){const e=1-s;return e*e*e*t}function cg(s,t){const e=1-s;return 3*e*e*s*t}function hg(s,t){return 3*(1-s)*s*s*t}function ug(s,t){return s*s*s*t}function Ls(s,t,e,n,i){return lg(s,t)+cg(s,e)+hg(s,n)+ug(s,i)}class Lh extends An{constructor(t=new ct,e=new ct,n=new ct,i=new ct){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new ct){const n=e,i=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ls(t,i.x,r.x,o.x,a.x),Ls(t,i.y,r.y,o.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class dg extends An{constructor(t=new C,e=new C,n=new C,i=new C){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new C){const n=e,i=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ls(t,i.x,r.x,o.x,a.x),Ls(t,i.y,r.y,o.y,a.y),Ls(t,i.z,r.z,o.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Dh extends An{constructor(t=new ct,e=new ct){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new ct){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new ct){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class fg extends An{constructor(t=new C,e=new C){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new C){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new C){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Ih extends An{constructor(t=new ct,e=new ct,n=new ct){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new ct){const n=e,i=this.v0,r=this.v1,o=this.v2;return n.set(Ps(t,i.x,r.x,o.x),Ps(t,i.y,r.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class pg extends An{constructor(t=new C,e=new C,n=new C){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new C){const n=e,i=this.v0,r=this.v1,o=this.v2;return n.set(Ps(t,i.x,r.x,o.x),Ps(t,i.y,r.y,o.y),Ps(t,i.z,r.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Uh extends An{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new ct){const n=e,i=this.points,r=(i.length-1)*t,o=Math.floor(r),a=r-o,l=i[o===0?o:o-1],c=i[o],h=i[o>i.length-2?i.length-1:o+1],u=i[o>i.length-3?i.length-1:o+2];return n.set(dc(a,l.x,c.x,h.x,u.x),dc(a,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new ct().fromArray(i))}return this}}var fc=Object.freeze({__proto__:null,ArcCurve:ig,CatmullRomCurve3:sg,CubicBezierCurve:Lh,CubicBezierCurve3:dg,EllipseCurve:Va,LineCurve:Dh,LineCurve3:fg,QuadraticBezierCurve:Ih,QuadraticBezierCurve3:pg,SplineCurve:Uh});class mg extends An{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new fc[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),i=this.getCurveLengths();let r=0;for(;r<i.length;){if(i[r]>=n){const o=i[r]-n,a=this.curves[r],l=a.getLength(),c=l===0?0:1-o/l;return a.getPointAt(c,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,i=this.curves.length;n<i;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let i=0,r=this.curves;i<r.length;i++){const o=r[i],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,l=o.getPoints(a);for(let c=0;c<l.length;c++){const h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(i.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const i=this.curves[e];t.curves.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(new fc[i.type]().fromJSON(i))}return this}}class gg extends mg{constructor(t){super(),this.type="Path",this.currentPoint=new ct,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new Dh(this.currentPoint.clone(),new ct(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,i){const r=new Ih(this.currentPoint.clone(),new ct(t,e),new ct(n,i));return this.curves.push(r),this.currentPoint.set(n,i),this}bezierCurveTo(t,e,n,i,r,o){const a=new Lh(this.currentPoint.clone(),new ct(t,e),new ct(n,i),new ct(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new Uh(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,i,r,o){const a=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+a,e+l,n,i,r,o),this}absarc(t,e,n,i,r,o){return this.absellipse(t,e,n,n,i,r,o),this}ellipse(t,e,n,i,r,o,a,l){const c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,i,r,o,a,l),this}absellipse(t,e,n,i,r,o,a,l){const c=new Va(t,e,n,i,r,o,a,l);if(this.curves.length>0){const u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);const h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class Wa extends be{constructor(t=[new ct(0,-.5),new ct(.5,0),new ct(0,.5)],e=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:i},e=Math.floor(e),i=Ae(i,0,Math.PI*2);const r=[],o=[],a=[],l=[],c=[],h=1/e,u=new C,d=new ct,f=new C,g=new C,_=new C;let m=0,p=0;for(let v=0;v<=t.length-1;v++)switch(v){case 0:m=t[v+1].x-t[v].x,p=t[v+1].y-t[v].y,f.x=p*1,f.y=-m,f.z=p*0,_.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case t.length-1:l.push(_.x,_.y,_.z);break;default:m=t[v+1].x-t[v].x,p=t[v+1].y-t[v].y,f.x=p*1,f.y=-m,f.z=p*0,g.copy(f),f.x+=_.x,f.y+=_.y,f.z+=_.z,f.normalize(),l.push(f.x,f.y,f.z),_.copy(g)}for(let v=0;v<=e;v++){const y=n+v*h*i,x=Math.sin(y),D=Math.cos(y);for(let E=0;E<=t.length-1;E++){u.x=t[E].x*x,u.y=t[E].y,u.z=t[E].x*D,o.push(u.x,u.y,u.z),d.x=v/e,d.y=E/(t.length-1),a.push(d.x,d.y);const T=l[3*E+0]*x,P=l[3*E+1],S=l[3*E+0]*D;c.push(T,P,S)}}for(let v=0;v<e;v++)for(let y=0;y<t.length-1;y++){const x=y+v*t.length,D=x,E=x+t.length,T=x+t.length+1,P=x+1;r.push(D,E,P),r.push(T,P,E)}this.setIndex(r),this.setAttribute("position",new Xt(o,3)),this.setAttribute("uv",new Xt(a,2)),this.setAttribute("normal",new Xt(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Wa(t.points,t.segments,t.phiStart,t.phiLength)}}class Wr extends Wa{constructor(t=1,e=1,n=4,i=8){const r=new gg;r.absarc(0,-e/2,t,Math.PI*1.5,0),r.absarc(0,e/2,t,0,Math.PI*.5),super(r.getPoints(n),i),this.type="CapsuleGeometry",this.parameters={radius:t,length:e,capSegments:n,radialSegments:i}}static fromJSON(t){return new Wr(t.radius,t.length,t.capSegments,t.radialSegments)}}class Ds extends be{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);const r=[],o=[],a=[],l=[],c=new C,h=new ct;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){const f=n+u/e*i;c.x=t*Math.cos(f),c.y=t*Math.sin(f),o.push(c.x,c.y,c.z),a.push(0,0,1),h.x=(o[d]/t+1)/2,h.y=(o[d+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new Xt(o,3)),this.setAttribute("normal",new Xt(a,3)),this.setAttribute("uv",new Xt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ds(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class mn extends be{constructor(t=1,e=1,n=1,i=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};const c=this;i=Math.floor(i),r=Math.floor(r);const h=[],u=[],d=[],f=[];let g=0;const _=[],m=n/2;let p=0;v(),o===!1&&(t>0&&y(!0),e>0&&y(!1)),this.setIndex(h),this.setAttribute("position",new Xt(u,3)),this.setAttribute("normal",new Xt(d,3)),this.setAttribute("uv",new Xt(f,2));function v(){const x=new C,D=new C;let E=0;const T=(e-t)/n;for(let P=0;P<=r;P++){const S=[],M=P/r,L=M*(e-t)+t;for(let H=0;H<=i;H++){const R=H/i,U=R*l+a,I=Math.sin(U),z=Math.cos(U);D.x=L*I,D.y=-M*n+m,D.z=L*z,u.push(D.x,D.y,D.z),x.set(I,T,z).normalize(),d.push(x.x,x.y,x.z),f.push(R,1-M),S.push(g++)}_.push(S)}for(let P=0;P<i;P++)for(let S=0;S<r;S++){const M=_[S][P],L=_[S+1][P],H=_[S+1][P+1],R=_[S][P+1];(t>0||S!==0)&&(h.push(M,L,R),E+=3),(e>0||S!==r-1)&&(h.push(L,H,R),E+=3)}c.addGroup(p,E,0),p+=E}function y(x){const D=g,E=new ct,T=new C;let P=0;const S=x===!0?t:e,M=x===!0?1:-1;for(let H=1;H<=i;H++)u.push(0,m*M,0),d.push(0,M,0),f.push(.5,.5),g++;const L=g;for(let H=0;H<=i;H++){const U=H/i*l+a,I=Math.cos(U),z=Math.sin(U);T.x=S*z,T.y=m*M,T.z=S*I,u.push(T.x,T.y,T.z),d.push(0,M,0),E.x=I*.5+.5,E.y=z*.5*M+.5,f.push(E.x,E.y),g++}for(let H=0;H<i;H++){const R=D+H,U=L+H;x===!0?h.push(U,U+1,R):h.push(U+1,U,R),P+=3}c.addGroup(p,P,x===!0?1:2),p+=P}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new mn(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Hs extends mn{constructor(t=1,e=1,n=32,i=1,r=!1,o=0,a=Math.PI*2){super(0,t,e,n,i,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:i,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new Hs(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Vs extends be{constructor(t=[],e=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:i};const r=[],o=[];a(i),c(n),h(),this.setAttribute("position",new Xt(r,3)),this.setAttribute("normal",new Xt(r.slice(),3)),this.setAttribute("uv",new Xt(o,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function a(v){const y=new C,x=new C,D=new C;for(let E=0;E<e.length;E+=3)f(e[E+0],y),f(e[E+1],x),f(e[E+2],D),l(y,x,D,v)}function l(v,y,x,D){const E=D+1,T=[];for(let P=0;P<=E;P++){T[P]=[];const S=v.clone().lerp(x,P/E),M=y.clone().lerp(x,P/E),L=E-P;for(let H=0;H<=L;H++)H===0&&P===E?T[P][H]=S:T[P][H]=S.clone().lerp(M,H/L)}for(let P=0;P<E;P++)for(let S=0;S<2*(E-P)-1;S++){const M=Math.floor(S/2);S%2===0?(d(T[P][M+1]),d(T[P+1][M]),d(T[P][M])):(d(T[P][M+1]),d(T[P+1][M+1]),d(T[P+1][M]))}}function c(v){const y=new C;for(let x=0;x<r.length;x+=3)y.x=r[x+0],y.y=r[x+1],y.z=r[x+2],y.normalize().multiplyScalar(v),r[x+0]=y.x,r[x+1]=y.y,r[x+2]=y.z}function h(){const v=new C;for(let y=0;y<r.length;y+=3){v.x=r[y+0],v.y=r[y+1],v.z=r[y+2];const x=m(v)/2/Math.PI+.5,D=p(v)/Math.PI+.5;o.push(x,1-D)}g(),u()}function u(){for(let v=0;v<o.length;v+=6){const y=o[v+0],x=o[v+2],D=o[v+4],E=Math.max(y,x,D),T=Math.min(y,x,D);E>.9&&T<.1&&(y<.2&&(o[v+0]+=1),x<.2&&(o[v+2]+=1),D<.2&&(o[v+4]+=1))}}function d(v){r.push(v.x,v.y,v.z)}function f(v,y){const x=v*3;y.x=t[x+0],y.y=t[x+1],y.z=t[x+2]}function g(){const v=new C,y=new C,x=new C,D=new C,E=new ct,T=new ct,P=new ct;for(let S=0,M=0;S<r.length;S+=9,M+=6){v.set(r[S+0],r[S+1],r[S+2]),y.set(r[S+3],r[S+4],r[S+5]),x.set(r[S+6],r[S+7],r[S+8]),E.set(o[M+0],o[M+1]),T.set(o[M+2],o[M+3]),P.set(o[M+4],o[M+5]),D.copy(v).add(y).add(x).divideScalar(3);const L=m(D);_(E,M+0,v,L),_(T,M+2,y,L),_(P,M+4,x,L)}}function _(v,y,x,D){D<0&&v.x===1&&(o[y]=v.x-1),x.x===0&&x.z===0&&(o[y]=D/2/Math.PI+.5)}function m(v){return Math.atan2(v.z,-v.x)}function p(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Vs(t.vertices,t.indices,t.radius,t.details)}}class Xa extends Vs{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-i,-n,0,-i,n,0,i,-n,0,i,n,-i,-n,0,-i,n,0,i,-n,0,i,n,0,-n,0,-i,n,0,-i,-n,0,i,n,0,i],o=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,o,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new Xa(t.radius,t.detail)}}class Ya extends Vs{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new Ya(t.radius,t.detail)}}class qa extends Vs{constructor(t=1,e=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],i=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,i,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new qa(t.radius,t.detail)}}class ii extends be{constructor(t=.5,e=1,n=32,i=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:i,thetaStart:r,thetaLength:o},n=Math.max(3,n),i=Math.max(1,i);const a=[],l=[],c=[],h=[];let u=t;const d=(e-t)/i,f=new C,g=new ct;for(let _=0;_<=i;_++){for(let m=0;m<=n;m++){const p=r+m/n*o;f.x=u*Math.cos(p),f.y=u*Math.sin(p),l.push(f.x,f.y,f.z),c.push(0,0,1),g.x=(f.x/e+1)/2,g.y=(f.y/e+1)/2,h.push(g.x,g.y)}u+=d}for(let _=0;_<i;_++){const m=_*(n+1);for(let p=0;p<n;p++){const v=p+m,y=v,x=v+n+1,D=v+n+2,E=v+1;a.push(y,x,E),a.push(x,D,E)}}this.setIndex(a),this.setAttribute("position",new Xt(l,3)),this.setAttribute("normal",new Xt(c,3)),this.setAttribute("uv",new Xt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ii(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class an extends be{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(o+a,Math.PI);let c=0;const h=[],u=new C,d=new C,f=[],g=[],_=[],m=[];for(let p=0;p<=n;p++){const v=[],y=p/n;let x=0;p===0&&o===0?x=.5/e:p===n&&l===Math.PI&&(x=-.5/e);for(let D=0;D<=e;D++){const E=D/e;u.x=-t*Math.cos(i+E*r)*Math.sin(o+y*a),u.y=t*Math.cos(o+y*a),u.z=t*Math.sin(i+E*r)*Math.sin(o+y*a),g.push(u.x,u.y,u.z),d.copy(u).normalize(),_.push(d.x,d.y,d.z),m.push(E+x,1-y),v.push(c++)}h.push(v)}for(let p=0;p<n;p++)for(let v=0;v<e;v++){const y=h[p][v+1],x=h[p][v],D=h[p+1][v],E=h[p+1][v+1];(p!==0||o>0)&&f.push(y,x,E),(p!==n-1||l<Math.PI)&&f.push(x,D,E)}this.setIndex(f),this.setAttribute("position",new Xt(g,3)),this.setAttribute("normal",new Xt(_,3)),this.setAttribute("uv",new Xt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new an(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class fe extends hs{static get type(){return"MeshLambertMaterial"}constructor(t){super(),this.isMeshLambertMaterial=!0,this.color=new Et(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Et(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ch,this.normalScale=new ct(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new He,this.combine=La,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Nh extends Se{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Et(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class _g extends Nh{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Se.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Et(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const Co=new se,pc=new C,mc=new C;class vg{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ct(512,512),this.map=null,this.mapPass=null,this.matrix=new se,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ba,this._frameExtents=new ct(1,1),this._viewportCount=1,this._viewports=[new _e(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;pc.setFromMatrixPosition(t.matrixWorld),e.position.copy(pc),mc.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(mc),e.updateMatrixWorld(),Co.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Co),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Co)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class xg extends vg{constructor(){super(new Sh(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Mg extends Nh{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Se.DEFAULT_UP),this.updateMatrix(),this.target=new Se,this.shadow=new xg}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Pa}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Pa);const _t=0,It=1,Ar=["蓝队","红队"],bs=[3107839,15881290],V={blueUniform:3106528,blueUniformDark:2181288,blueHelmet:14278374,blueAccent:16054010,blueFlag:3111935,redUniform:15226187,redUniformDark:11549236,redHelmet:4014667,redAccent:16764735,redFlag:16734794,neutralFlag:13620442,skin:16764840,dark:2830134,gunMetal:4672855,gunWood:11037237,white:16777215,black:1382171,concrete:13225684,concreteDark:10988981,roofBlue:4943784,roofRed:12077626,roofWhite:15921902,brick:12998467,warehouseWood:13208146,warehouseWoodDark:11037756,wood:12880458,woodDark:9067054,sandbag:14271629,sandbagDark:12757876,metal:10134961,metalDark:7174019,containerBlue:3896534,containerRed:13589068,containerTeal:3119764,rock:10197909,rockDark:8553341,treeTrunk:8015660,treeLeaf:4169302,treeLeaf2:5814370,yellow:16764735,orange:16747566,red:15091517,blue:3106528,water:4698344,grass:7651922,grassDark:5941314,cloud:16777215,ringNeutral:15265008},yg=[V.blueUniform,V.redUniform],Sg=[V.blueUniformDark,V.redUniformDark],bg=[V.blueHelmet,V.redHelmet],wg=[V.blueAccent,V.redAccent],gc=[V.blueFlag,V.redFlag],Qn=250,Sn=10,_c=2,Eg=1,Tg=2.5,Ag=.3,Cr=-.62,Cg=6,Rg=14,vc=160,ws=90,xc=.42,Es=1.62,Pg=5,Lg=8.2,Dg=3,fn=4.7,_r=6.4,Ig=7.6,Ug=21,zh=64,Mc=4.5,Ng=9,zg=7,Fg=6,yc=90,Og=.6,Bg=100,kg=50,Hg=250,Vg=25,Sc=40,Gg=1.35,bc=2.5,Wg=1.4,wc=.6,Fh=55,Oh=18,Cs=1.7;function ee(s,t,e){return s<t?t:s>e?e:s}function Ye(s){return s<0?0:s>1?1:s}function pe(s,t,e){return s+(t-s)*e}function Zn(s,t,e){const n=Ye((e-s)/(t-s));return n*n*(3-2*n)}function Nn(s,t,e){const n=t-s;return Math.abs(n)<=e?t:s+Math.sign(n)*e}function Xg(s,t,e){let n=t-s;for(;n>Math.PI;)n-=Math.PI*2;for(;n<-Math.PI;)n+=Math.PI*2;return s+n*Ye(e)}function Ec(s){let t=s>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function Ut(s,t){return s+Math.random()*(t-s)}class Yg{constructor(t){this.canvas=t,window.addEventListener("keydown",i=>{const r=i.target instanceof HTMLElement&&i.target.tagName==="BUTTON";(i.code==="Tab"||i.code==="Space")&&!r&&i.preventDefault(),!i.repeat&&(this.down.add(i.code),this.edges.add(i.code))}),window.addEventListener("keyup",i=>{this.down.delete(i.code)}),window.addEventListener("blur",()=>{this.down.clear(),this.fireDown=!1,this.adsDown=!1}),window.addEventListener("mousemove",i=>{(document.pointerLockElement===this.canvas||this.captureMouse)&&(this.dx+=i.movementX||0,this.dy+=i.movementY||0)});const e=i=>{i.target!==this.canvas&&document.pointerLockElement!==this.canvas||(i.button===0?(this.fireDown=!0,this.firePressed=!0):i.button===2&&(this.adsDown=!0))},n=i=>{i.button===0?this.fireDown=!1:i.button===2&&(this.adsDown=!1)};window.addEventListener("mousedown",e),window.addEventListener("mouseup",n),t.addEventListener("contextmenu",i=>i.preventDefault())}down=new Set;edges=new Set;dx=0;dy=0;fireDown=!1;firePressed=!1;adsDown=!1;captureMouse=!1;pressed(t){return this.edges.has(t)}isDown(t){return this.down.has(t)}endFrame(){this.edges.clear(),this.dx=0,this.dy=0,this.firePressed=!1}reset(){this.down.clear(),this.edges.clear(),this.dx=0,this.dy=0,this.fireDown=!1,this.firePressed=!1,this.adsDown=!1}}class qg{constructor(t){this.canvas=t,this.noLock=new URLSearchParams(location.search).has("nolock"),this.renderer=new j0({canvas:t,antialias:!0,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=Jc,this.renderer.outputColorSpace=Be,this.renderer.toneMapping=jc,this.renderer.toneMappingExposure=1.06,this.scene=new Q0,this.scene.background=new Et(10143464),this.scene.fog=new Ha(13295600,140,430),this.camera=new rn(zh,16/9,.08,1400),this.camera.rotation.order="YXZ",this.scene.add(this.camera),this.hemi=new _g(16182488,6452037,1.25),this.scene.add(this.hemi),this.sun=new Mg(16768944,2.55),this.sun.castShadow=!0,this.sun.shadow.mapSize.set(2048,2048);const e=this.sun.shadow.camera;e.near=1,e.far=170,e.left=-50,e.right=50,e.top=50,e.bottom=-50,this.sun.shadow.bias=-6e-4,this.sun.shadow.normalBias=.05,this.scene.add(this.sun),this.scene.add(this.sun.target),this.input=new Yg(t),document.addEventListener("pointerlockchange",()=>{const n=document.pointerLockElement===t;this.pointerLocked=n,n?(this.lockFailCount=0,window.clearTimeout(this.lockTimer),this.wasLocked=!0):this.wasLocked&&(this.wasLocked=!1,this.onUnlock?.())}),document.addEventListener("pointerlockerror",()=>{this.lockFailCount++,(this.noLock||this.lockFailCount>=2)&&(this.fallbackAim=!0)}),window.addEventListener("resize",()=>this.resize()),this.resize(),t.addEventListener("mousedown",n=>{n.button===0&&!this.aimReady&&!this.noLock&&this.requestLock()})}renderer;scene;camera;sun;hemi;input;pointerLocked=!1;fallbackAim=!1;noLock;lockFailCount=0;lockTimer=0;wasLocked=!1;onUnlock=null;get aimReady(){return this.pointerLocked||this.fallbackAim||this.noLock}resize(){const t=window.innerWidth,e=window.innerHeight;this.camera.aspect=t/Math.max(1,e),this.camera.updateProjectionMatrix(),this.renderer.setSize(t,e,!1),this.canvas.style.width="100vw",this.canvas.style.height="100vh"}requestLock(){if(this.noLock){this.fallbackAim=!0;return}if(!this.pointerLocked){try{const t=this.canvas.requestPointerLock();t&&typeof t.then=="function"&&t.catch(()=>{this.lockFailCount++,this.lockFailCount>=2&&(this.fallbackAim=!0)})}catch{this.lockFailCount++,this.lockFailCount>=2&&(this.fallbackAim=!0)}window.clearTimeout(this.lockTimer),this.lockTimer=window.setTimeout(()=>{this.pointerLocked||(this.lockFailCount++,this.lockFailCount>=1&&(this.fallbackAim=!0))},650)}}exitLock(){document.pointerLockElement===this.canvas&&document.exitPointerLock()}updateShadow(t){this.sun.position.set(t.x+38,t.y+62,t.z+30),this.sun.target.position.set(t.x,t.y,t.z),this.sun.target.updateMatrixWorld()}start(t){let e=performance.now();const n=i=>{const r=Math.min(.05,Math.max(1e-4,(i-e)/1e3));e=i,t(r,i/1e3),this.renderer.render(this.scene,this.camera),requestAnimationFrame(n)};requestAnimationFrame(n)}}const Tc=new C,Si={topY:6,flatR:10.2,midY:3.85,midIn:13.4,midOut:19.6,lowY:1.95,lowIn:22.8,lowOut:28.8,slopeR:36},qe={x:0,z:4.6,baseY:Si.topY,height:28,antenna:4.4},At=[{id:"A",name:"A 检查站",desc:"西线检查站",x:-112,y:.5,z:-6},{id:"B",name:"B 北林",desc:"北线松林",x:-18,y:.8,z:-86},{id:"C",name:"C 铁塔山",desc:"信号铁塔山",x:0,y:Si.topY,z:0},{id:"D",name:"D 加油站",desc:"东线加油站",x:116,y:.5,z:8}],Ac=[1,0,0,-1],$g=[0,1,2,3],Cc={W:{x:-192,z:-4},E:{x:192,z:6}},Kn={x:26,z:92},Ue=[[-212,-2],[-206,-40],[-184,-76],[-170,-104],[-138,-100],[-112,-136],[-56,-126],[-28,-150],[28,-148],[58,-126],[112,-136],[138,-100],[170,-104],[184,-76],[206,-40],[212,-4],[202,48],[184,86],[150,106],[126,94],[96,128],[52,134],[18,150],[-18,148],[-52,134],[-96,126],[-128,96],[-150,108],[-184,84],[-204,46]],Bh={minX:-232,maxX:232,minZ:-150,maxZ:150};function $a(s,t){let e=!1;const n=Ue.length;for(let i=0,r=n-1;i<n;r=i++){const o=Ue[i][0],a=Ue[i][1],l=Ue[r][0],c=Ue[r][1];a>t!=c>t&&s<(l-o)*(t-a)/(c-a)+o&&(e=!e)}return e}function Za(s,t){let e=1/0,n={x:0,z:0,d:1/0,nx:0,nz:1};const i=Ue.length;for(let r=0;r<i;r++){const o=Ue[r],a=Ue[(r+1)%i],l=a[0]-o[0],c=a[1]-o[1],h=l*l+c*c||1,u=ee(((s-o[0])*l+(t-o[1])*c)/h,0,1),d=o[0]+l*u,f=o[1]+c*u,g=Math.hypot(s-d,t-f);if(g<e){e=g;let _=-c,m=l;const p=Math.hypot(_,m)||1;_/=p,m/=p,$a(d+_*.6,f+m*.6)||(_=-_,m=-m),n={x:d,z:f,d:g,nx:_,nz:m}}}return n}function kh(s,t){const e=Za(s,t);return $a(s,t)?-e.d:e.d}function Ze(s,t,e=0){return $a(s,t)&&Za(s,t).d>=e}function Ur(s,t,e=.6){if(Ze(s,t,e))return{x:s,z:t,moved:!1};const n=Za(s,t);return{x:n.x+n.nx*e,z:n.z+n.nz*e,moved:!0}}function Zg(){let s=0;for(let t=0;t<Ue.length;t++){const e=Ue[t],n=Ue[(t+1)%Ue.length];s+=e[0]*n[1]-n[0]*e[1]}return Math.abs(s)/2}const Ta={x0:62,x1:198};function Me(s){const t=Math.abs(s);return t<Ta.x0||t>Ta.x1+4?9999:42+4*(1-Math.cos((t-64)*.055))}const Ro={bedY:-1.7,carveIn:1.5,carveOut:5.4},Nr=[{x:-124,halfW:4.2,bedY:-.7},{x:124,halfW:4.2,bedY:-.7}],ji=[{name:"西关石桥",x:-156,z:Me(-156),halfW:4.8,halfL:6.5,ramp:3.2,deckY:.9},{name:"西溪石桥",x:-84,z:Me(-84),halfW:4.8,halfL:6.5,ramp:3.2,deckY:.9},{name:"东溪石桥",x:84,z:Me(84),halfW:4.8,halfL:6.5,ramp:3.2,deckY:.9},{name:"东关石桥",x:156,z:Me(156),halfW:4.8,halfL:6.5,ramp:3.2,deckY:.9}],Kg=.5;function Is(s,t){let e=null;for(const n of ji){if(Math.abs(s-n.x)>n.halfW)continue;const i=Math.abs(t-n.z);if(i<=n.halfL)return Math.max(e??-1/0,n.deckY);if(i<=n.halfL+n.ramp){const r=(i-n.halfL)/n.ramp,o=pe(n.deckY,Kg,r);e=Math.max(e??-1/0,o)}}return e}const Ka=[{x:-48,z:-24,h:2.2,r:8},{x:48,z:-24,h:2.2,r:8},{x:-52,z:26,h:2,r:7},{x:52,z:26,h:2,r:7},{x:-66,z:102,h:2.6,r:10},{x:66,z:102,h:2.6,r:10},{x:-36,z:-108,h:2.4,r:9},{x:36,z:-108,h:2.4,r:9},{x:-158,z:-84,h:2.4,r:9},{x:158,z:-84,h:2.4,r:9}];function Jg(s){return s.map(([t,e])=>[-t,e])}const Hh=[[[-176,-54],[-152,-64],[-128,-70],[-106,-62]],[[-166,74],[-144,66],[-122,74]],[[-66,-28],[-48,-34],[-32,-30]],[[-64,58],[-46,62],[-30,56]]],zr=Hh.flatMap(s=>[{pts:s,halfW:1.35,depth:.85,bank:2.2},{pts:Jg(s),halfW:1.35,depth:.85,bank:2.2}]);function Vh(s,t,e,n,i,r){const o=i-e,a=r-n,l=o*o+a*a,c=l>1e-9?ee(((s-e)*o+(t-n)*a)/l,0,1):0;return Math.hypot(s-(e+o*c),t-(n+a*c))}function Rs(s,t){let e=0;for(const n of zr)for(let i=0;i<n.pts.length-1;i++){const r=Vh(s,t,n.pts[i][0],n.pts[i][1],n.pts[i+1][0],n.pts[i+1][1]),o=1-Zn(n.halfW,n.halfW+n.bank,r);o>e&&(e=o)}return e}const jg=[{x:-192,z:-4,y:.5,r0:15,r1:26},{x:192,z:6,y:.5,r0:15,r1:26},{x:-112,z:-6,y:.5,r0:16,r1:27},{x:116,z:8,y:.5,r0:16,r1:27},{x:-18,z:-86,y:.8,r0:12,r1:24},{x:Kn.x,z:Kn.z,y:.5,r0:11,r1:20}];function Qg(s){const t=Si;return s<=t.flatR?t.topY:s<=t.midIn?pe(t.topY,t.midY,(s-t.flatR)/(t.midIn-t.flatR)):s<=t.midOut?t.midY:s<=t.lowIn?pe(t.midY,t.lowY,(s-t.midOut)/(t.lowIn-t.midOut)):s<=t.lowOut?t.lowY:pe(t.lowY,.5,(s-t.lowOut)/(t.slopeR-t.lowOut))}function wt(s,t){let e=.38+.22*Math.sin(Math.abs(s)*.05+.4)*Math.cos(t*.06-.3)+.14*Math.sin((s+t)*.043+1.1);const n=Math.hypot(s-At[1].x,t-At[1].z);n<48&&(e+=1.35*(1-Zn(10,48,n)));for(const l of jg){const c=Math.hypot(s-l.x,t-l.z);c<l.r1&&(e=pe(e,l.y,1-Zn(l.r0,l.r1,c)))}for(const l of Ka){const c=Math.hypot(s-l.x,t-l.z);c<l.r&&(e+=l.h*(1-Zn(0,l.r,c)))}const i=Math.hypot(s,t*.96);if(i<Si.slopeR+4){const l=1-Zn(Si.slopeR-3,Si.slopeR+3,i);e=pe(e,Qg(i),l)}const r=Me(s);if(r<9e3){const l=Math.abs(t-r),c=1-Zn(Ro.carveIn,Ro.carveOut,l);if(c>0){let h=Ro.bedY;for(const u of Nr){const d=Math.abs(s-u.x);d<u.halfW+1.5&&(h=pe(h,u.bedY,1-Zn(u.halfW*.55,u.halfW+1.5,d)))}e=pe(e,h,c)}}const o=Rs(s,t);o>0&&(e-=.85*o);const a=kh(s,t);if(a>0){const l=Zn(0,36,a),c=Math.atan2(t,s);e+=l*(18+4*Math.sin(s*.05+t*.04)+3*Math.sin(c*4+1.2))}return Math.max(e,-.52)}function De(s,t){const e=wt(s,t),n=Is(s,t);return n===null?e:Math.max(e,n)}const Fr=[{width:7.2,pts:[[-198,-4],[-176,-4],[-146,-6],[-112,-6],[-78,-2],[-42,1],[0,0],[42,2],[80,5],[116,8],[150,8],[176,6],[204,6]]},{width:5,pts:[[-190,-16],[-170,-30],[-140,-44],[-112,-36],[-80,-54],[-48,-72],[-18,-80],[12,-74],[44,-68],[76,-54],[100,-36],[116,-16],[150,-10],[190,-8]]},{width:5,pts:[[-18,-86],[-12,-66],[-6,-46],[0,-24],[0,0]]},{width:5.2,pts:[[0,0],[4,22],[10,44],[18,64],[26,86]]},{width:4.4,pts:[[-190,8],[-174,26],[-160,34],[-156,46],[-144,60],[-120,74],[-96,84],[-56,78],[4,84],[26,90],[48,88],[62,76],[96,84],[120,74],[144,60],[156,46],[160,34],[174,26],[190,20]]},{width:4,pts:[[-112,8],[-104,24],[-94,36],[-84,46],[-78,58],[-64,72],[-40,78],[4,84]]},{width:4,pts:[[116,26],[106,38],[94,46],[84,52],[78,64],[62,74],[48,88],[26,90]]},{width:4.2,pts:[[-190,-14],[-174,-44],[-140,-86],[-98,-108],[-52,-120],[-18,-124],[16,-124],[58,-118],[102,-96],[140,-70],[174,-40],[190,-6]]},{width:3,pts:[[-108,30],[-118,38],[-124,46],[-124,56],[-120,72]]},{width:3,pts:[[124,30],[124,40],[124,50],[120,74]]}];function Ja(s,t){const e=[],n=r=>s[ee(r,0,s.length-1)];for(let r=0;r<s.length-1;r++){const o=n(r-1),a=n(r),l=n(r+1),c=n(r+2),h=Math.hypot(l[0]-a[0],l[1]-a[1]),u=Math.max(2,Math.ceil(h/t));for(let d=0;d<u;d++){const f=d/u,g=f*f,_=g*f,m=.5*(2*a[0]+(-o[0]+l[0])*f+(2*o[0]-5*a[0]+4*l[0]-c[0])*g+(-o[0]+3*a[0]-3*l[0]+c[0])*_),p=.5*(2*a[1]+(-o[1]+l[1])*f+(2*o[1]-5*a[1]+4*l[1]-c[1])*g+(-o[1]+3*a[1]-3*l[1]+c[1])*_);e.push({x:m,z:p})}}const i=s[s.length-1];return e.push({x:i[0],z:i[1]}),e}const t_=Fr.map(s=>({pts:Ja(s.pts,2.4),width:s.width}));function Rc(s,t){let e=1/0;for(const n of t_){const i=n.pts;for(let r=0;r<i.length-1;r++){const o=Vh(s,t,i[r].x,i[r].z,i[r+1].x,i[r+1].z);o<e&&(e=o)}}return e}const Gh=[["A",-112,-6],["B",-18,-86],["C",0,0],["D",116,8],["W_base",-192,-4],["W_gate",-176,-4],["W_n",-190,-16],["W_s",-190,8],["E_base",192,6],["E_gate",176,6],["E_n",190,-7],["E_s",190,19],["A_w",-146,-6],["A_gate_w",-126,-6],["A_gate_e",-98,-6],["C_w_foot",-42,0],["C_w_low",-27,0],["C_w_mid",-17,0],["C_e_mid",17,0],["C_e_low",27,0],["C_e_foot",42,3],["D_gate_w",100,8],["D_gate_e",132,8],["D_e",150,8],["A_n",-112,-24],["A_s",-112,10],["D_n",116,-10],["D_s",116,28],["C_n_foot",0,-42],["C_n_low",0,-27],["C_n_mid",0,-17],["C_s_mid",0,17],["C_s_low",0,27],["C_s_foot",0,42],["C_s_road",10,64],["mt_nw",-12,-12],["mt_ne",12,-12],["mt_sw",-12,12],["mt_se",12,12],["B_s",-18,-64],["B_w",-44,-84],["B_e",6,-86],["B_n",-18,-108],["B_nw",-46,-106],["B_ne",10,-110],["B_sw",-44,-66],["B_se",8,-64],["nw_a",-112,-36],["nw_b",-74,-58],["ne_b",52,-70],["ne_a",88,-40],["on_w1",-174,-44],["on_w2",-140,-86],["on_w3",-98,-108],["on_w4",-52,-120],["on_0",-18,-124],["on_e4",16,-124],["on_e3",58,-118],["on_e2",102,-96],["on_e1",174,-40],["w_ridge",-72,-34],["e_ridge",72,-34],["w_b1_n",-92,32],["w_b1",-84,Me(-84)],["w_b1_s",-78,58],["e_b1_n",92,32],["e_b1",84,Me(84)],["e_b1_s",78,58],["w_b0_n",-160,32],["w_b0",-156,Me(-156)],["w_b0_s",-144,60],["e_b0_n",160,32],["e_b0",156,Me(156)],["e_b0_s",144,60],["w_base_s",-174,26],["e_base_s",174,26],["s_w1",-56,76],["s_w3",-96,84],["s_w4",-120,74],["s_e1",62,76],["s_e3",96,84],["s_e4",120,74],["s_farm_w",4,84],["s_farm",26,82],["s_farm_e",48,88],["ford_w_n",-124,40],["ford_w",-124,Me(-124)],["ford_w_s",-124,60],["ford_e_n",124,40],["ford_e",124,Me(124)],["ford_e_s",124,60],["m38_nw",-38,-44],["m38_ne",38,-44],["m38_sw",-38,44],["m38_se",38,44]],e_=[["W_base","W_gate"],["W_gate","A_w"],["A_w","A_gate_w"],["A_gate_w","A"],["A","A_gate_e"],["A_gate_e","C_w_foot"],["C_w_foot","C_w_low"],["C_w_low","C_w_mid"],["C_w_mid","C"],["C","C_e_mid"],["C_e_mid","C_e_low"],["C_e_low","C_e_foot"],["C_e_foot","D_gate_w"],["D_gate_w","D"],["D","D_gate_e"],["D_gate_e","D_e"],["D_e","E_gate"],["E_gate","E_base"],["W_base","W_n"],["W_base","W_s"],["W_n","W_gate"],["W_s","W_gate"],["E_base","E_n"],["E_base","E_s"],["E_n","E_gate"],["E_s","E_gate"],["A","A_n"],["A","A_s"],["A_n","A_gate_w"],["A_n","w_ridge"],["A_n","nw_a"],["A_s","w_b1_n"],["D","D_n"],["D","D_s"],["D_n","D_gate_e"],["D_n","e_ridge"],["D_n","ne_a"],["D_s","e_b1_n"],["w_ridge","nw_b"],["w_ridge","C_w_foot"],["w_ridge","m38_nw"],["e_ridge","ne_b"],["e_ridge","C_e_foot"],["e_ridge","m38_ne"],["m38_nw","C_n_foot"],["m38_nw","B_sw"],["m38_ne","C_n_foot"],["m38_ne","B_se"],["m38_sw","C_s_foot"],["m38_se","C_s_foot"],["m38_sw","s_w1"],["m38_se","s_e1"],["C","C_n_mid"],["C","C_s_mid"],["C_w_mid","mt_nw"],["mt_nw","C_n_mid"],["C_n_mid","mt_ne"],["mt_ne","C_e_mid"],["C_e_mid","mt_se"],["mt_se","C_s_mid"],["C_s_mid","mt_sw"],["mt_sw","C_w_mid"],["C_n_mid","C_n_low"],["C_n_low","C_n_foot"],["C_s_mid","C_s_low"],["C_s_low","C_s_foot"],["C_s_foot","C_s_road"],["C_s_road","s_farm"],["C_n_foot","B_s"],["B","B_s"],["B","B_w"],["B","B_e"],["B","B_n"],["B_w","B_sw"],["B_w","B_nw"],["B_e","B_se"],["B_e","B_ne"],["B_n","B_nw"],["B_n","B_ne"],["B_sw","nw_b"],["B_se","ne_b"],["B_nw","on_w3"],["B_ne","on_e3"],["B_sw","w_ridge"],["B_se","e_ridge"],["nw_a","nw_b"],["ne_a","ne_b"],["W_n","on_w1"],["on_w1","on_w2"],["on_w2","on_w3"],["on_w3","on_w4"],["on_w4","on_0"],["on_0","on_e4"],["on_e4","on_e3"],["on_e3","on_e2"],["on_e2","on_e1"],["on_e1","E_n"],["W_s","w_base_s"],["w_base_s","w_b0_n"],["w_b0_n","w_b0"],["w_b0","w_b0_s"],["w_b0_s","s_w4"],["s_w4","s_w3"],["s_w3","s_w1"],["s_w1","s_farm_w"],["s_farm_w","s_farm"],["s_farm","s_farm_e"],["s_farm_e","s_e1"],["s_e1","s_e3"],["s_e3","s_e4"],["s_e4","e_b0_s"],["e_b0_s","e_b0"],["e_b0","e_b0_n"],["e_b0_n","e_base_s"],["e_base_s","E_s"],["w_b1_n","w_b1"],["w_b1","w_b1_s"],["w_b1_n","w_b0_n"],["w_b1_s","s_w1"],["e_b1_n","e_b1"],["e_b1","e_b1_s"],["e_b1_n","e_b0_n"],["e_b1_s","s_e1"],["ford_w_n","ford_w"],["ford_w","ford_w_s"],["ford_w_n","w_b1_n"],["ford_w_n","w_b0_n"],["ford_w_s","s_w4"],["ford_e_n","ford_e"],["ford_e","ford_e_s"],["ford_e_n","e_b1_n"],["ford_e_n","e_b0_n"],["ford_e_s","s_e4"]],gn=Gh.map(([,s,t])=>[s,t]),Or={};Gh.forEach(([s],t)=>{Or[s]=t});const n_=e_.map(([s,t])=>{const e=Or[s],n=Or[t];if(e===void 0||n===void 0)throw new Error(`nav edge label missing: ${s}-${t}`);return[e,n]});gn.map(([s,t])=>({x:s,z:t}));const bi=gn.length,En=[],oi=[];for(let s=0;s<bi;s++)En.push(new Array(bi).fill(1/0)),oi.push(new Array(bi).fill(-1)),En[s][s]=0,oi[s][s]=s;for(const[s,t]of n_){const e=Math.hypot(gn[s][0]-gn[t][0],gn[s][1]-gn[t][1]);En[s][t]=Math.min(En[s][t],e),En[t][s]=Math.min(En[t][s],e),oi[s][t]=t,oi[t][s]=s}for(let s=0;s<bi;s++)for(let t=0;t<bi;t++)for(let e=0;e<bi;e++){const n=En[t][s]+En[s][e];n<En[t][e]&&(En[t][e]=n,oi[t][e]=oi[t][s])}function i_(s,t){let e=0,n=1/0;for(let i=0;i<bi;i++){const r=(gn[i][0]-s)**2+(gn[i][1]-t)**2;r<n&&(n=r,e=i)}return e}function Pc(s,t){if(s===t)return[s];if(oi[s][t]<0)return[s,t];const e=[s];let n=s,i=0;for(;n!==t&&i++<64&&(n=oi[n][t],!(n<0));)e.push(n);return e}const nn=s=>s.map(t=>Or[t]),s_=[[nn(["A_n","nw_a","W_n"]),nn(["A_gate_e","A_gate_w","C_w_foot"]),nn(["A_s","w_b1_n","w_ridge"])],[nn(["B_n","B_nw","B_ne","on_0"]),nn(["B_s","B_w","B_e"]),nn(["B_sw","nw_b","B_se","ne_b"])],[nn(["C_n_low","C_n_mid"]),nn(["C_w_foot","C_w_mid","C_e_foot","C_e_mid"]),nn(["C_s_low","C_s_mid"])],[nn(["D_n","ne_a","E_n"]),nn(["D_gate_w","D_gate_e","C_e_foot"]),nn(["D_s","e_b1_n","e_ridge"])]],Wh=s_.map(s=>[...new Set(s.flat())]);function r_(s,t,e,n){const i=i_(s,t),r=$g[e];let o;if(n!==void 0&&n!==r){const a=Pc(i,n);o=a.includes(r)?a:a.concat([r])}else o=Pc(i,r);return o.map(a=>({x:gn[a][0],z:gn[a][1]}))}function ja(s,t){const e=s.index?s.toNonIndexed():s,n=e.attributes.position,i=e.attributes.normal,r=new Float32Array(n.count*3),o=new Float32Array(i.count*3);for(let a=0;a<n.count;a++)r[a*3]=n.getX(a)*1,r[a*3+1]=n.getY(a)*1,r[a*3+2]=n.getZ(a)*1,o[a*3]=i.getX(a),o[a*3+1]=i.getY(a),o[a*3+2]=i.getZ(a);return{pos:r,nor:o}}const pi=ja(new _n(1,1,1)),vr=ja(new mn(.5,.5,1,8)),o_=ja(new Hs(.5,1,7)),xr=new Et;class a_{pos=[];nor=[];col=[];tris=0;addTRS(t,e,n,i,r,o,a,l,c=0){xr.setHex(l);const h=xr.r,u=xr.g,d=xr.b,f=Math.cos(c),g=Math.sin(c);for(let _=0;_<t.pos.length;_+=3){const m=t.pos[_]*r,p=t.pos[_+1]*o,v=t.pos[_+2]*a,y=m*f+v*g,x=-m*g+v*f;this.pos.push(e+y,n+p,i+x);const D=t.nor[_]*r,E=t.nor[_+1]*o,T=t.nor[_+2]*a,P=D*f+T*g,S=-D*g+T*f,M=Math.hypot(P,E,S)||1;this.nor.push(P/M,E/M,S/M),this.col.push(h,u,d),this.tris++}this.tris-=0}build(){const t=new be;t.setAttribute("position",new Xt(this.pos,3)),t.setAttribute("normal",new Xt(this.nor,3)),t.setAttribute("color",new Xt(this.col,3)),t.computeBoundingSphere(),this.tris=this.pos.length/9;const e=new fe({vertexColors:!0,flatShading:!0}),n=new Tt(t,e);return n.castShadow=!0,n.receiveShadow=!0,n}}function l_(s,t,e,n){let i=0,r=n,o=-1,a=0;const l=[s.x,s.y,s.z],c=[t.x,t.y,t.z],h=[e.minX,e.minY,e.minZ],u=[e.maxX,e.maxY,e.maxZ];for(let f=0;f<3;f++){if(Math.abs(c[f])<1e-8){if(l[f]<h[f]||l[f]>u[f])return null;continue}let g=(h[f]-l[f])/c[f],_=(u[f]-l[f])/c[f],m=-1;if(g>_){const p=g;g=_,_=p,m=1}if(g>i&&(i=g,o=f,a=m),_<r&&(r=_),i>r)return null}if(o<0||i>=n||i<0)return null;const d=[0,0,0];return d[o]=a,{t:i,nx:d[0],ny:d[1],nz:d[2]}}function c_(s,t,e,n){const i=s.x-e.x,r=s.z-e.z,o=t.x*t.x+t.z*t.z,a=2*(i*t.x+r*t.z),l=i*i+r*r-e.r*e.r;if(o>1e-9){const c=a*a-4*o*l;if(c>=0){const h=Math.sqrt(c);for(const u of[(-a-h)/(2*o),(-a+h)/(2*o)]){if(u<.001||u>=n)continue;const d=s.y+t.y*u;if(d<e.minY||d>e.maxY)continue;const f=i+t.x*u,g=r+t.z*u,_=Math.hypot(f,g)||1;return{t:u,nx:f/_,ny:0,nz:g/_}}}}if(Math.abs(t.y)>1e-6){const c=(e.maxY-s.y)/t.y;if(c>.001&&c<n){const h=s.x+t.x*c-e.x,u=s.z+t.z*c-e.z;if(h*h+u*u<=e.r*e.r)return{t:c,nx:0,ny:1,nz:0}}}return null}function Lc(s,t,e,n){return e.kind==="box"?l_(s,t,e,n):c_(s,t,e,n)}function h_(s,t,e){let i=0,r=s.y-wt(s.x,s.z);if(r<=0)return null;for(let o=.75;o<=e+.75;o+=.75){const a=Math.min(o,e),l=s.x+t.x*a,c=s.y+t.y*a,h=s.z+t.z*a,u=c-wt(l,h);if(u<=0){const d=r/(r-u||1),f=i+(a-i)*d,g=s.x+t.x*f,_=s.z+t.z*f,m=.3,p=(wt(g+m,_)-wt(g-m,_))/(2*m),v=(wt(g,_+m)-wt(g,_-m))/(2*m),y=-p,x=1,D=-v,E=Math.hypot(y,x,D)||1;return{t:f,nx:y/E,ny:x/E,nz:D/E}}if(i=a,r=u,a>=e)break}return null}function u_(s){const t=document.createElement("canvas");t.width=128,t.height=128;const e=t.getContext("2d");e.fillStyle="rgba(18, 26, 40, 0.82)",e.beginPath(),e.arc(64,64,52,0,Math.PI*2),e.fill(),e.lineWidth=9,e.strokeStyle="#ffffff",e.stroke(),e.fillStyle="#ffffff",e.font="bold 72px Arial, sans-serif",e.textAlign="center",e.textBaseline="middle",e.fillText(s,64,68);const n=new Ph(t),i=new Ir({map:n,transparent:!0,depthTest:!1}),r=new Rh(i);return r.scale.set(2.5,2.5,1),r.renderOrder=10,r}function d_(s,t){const e=t.attributes.position,n=t.attributes.normal,i=[],r=[];for(const[a,l,c]of s)for(let h=0;h<e.count;h++){i.push(e.getX(h)*a,e.getY(h)*l+c,e.getZ(h)*a);const u=n.getX(h)/a,d=n.getY(h)/l,f=n.getZ(h)/a,g=Math.hypot(u,d,f)||1;r.push(u/g,d/g,f/g)}const o=new be;return o.setAttribute("position",new Xt(i,3)),o.setAttribute("normal",new Xt(r,3)),o.computeBoundingSphere(),o}class f_{scene;colliders=[];rayExtra=[];mapRects=[];coverPoints=[];explosives=[];batcher=new a_;staticMesh=null;roadMesh=null;waterMesh;pointVisuals=[];clouds=[];dishes=[];smokePuffs=[];towerBeacon;towerBeaconMat=null;cloudsHidden=!1;treeCount=0;rockCount=0;constructor(t){this.scene=t,this.buildTerrain(),this.buildWater(),this.buildSkyDecor(),this.buildBattleSmoke(),this.buildRoads(),this.buildBridges(),this.buildTower(),this.buildBase(-1),this.buildBase(1),this.buildCheckpoint(),this.buildGasStation(),this.buildHillTop(),this.buildSouthFarm(),this.buildMidCover(),this.buildOuterCover(),this.buildTrenchProps(),this.buildPlazas(),this.buildPointVisuals(),this.finalizeStatic(),this.buildScatter(),this.buildCoverPoints()}box(t,e,n,i,r,o,a,l={}){const c=l.rotY??0;if(this.batcher.addTRS(pi,t,n+r/2,e,i,r,o,a,c),l.solid!==!1){const h=c===0?i/2:Math.max(i,o)/2,u=c===0?o/2:Math.max(i,o)/2;this.colliders.push({kind:"box",x:t,z:e,r:0,minX:t-h,maxX:t+h,minY:n,maxY:n+r,minZ:e-u,maxZ:e+u,cover:l.cover??(r>=1.4?"high":"low")}),i*o>=4.5&&r<=9&&this.mapRects.push({minX:t-i/2,maxX:t+i/2,minZ:e-o/2,maxZ:e+o/2})}}cyl(t,e,n,i,r,o,a={}){this.batcher.addTRS(vr,t,n+r/2,e,i*2,r,i*2,o),a.solid!==!1&&this.colliders.push({kind:"cyl",x:t,z:e,r:i,minX:t-i,maxX:t+i,minY:n,maxY:n+r,minZ:e-i,maxZ:e+i,cover:a.cover??(r>=1.4?"high":"low")})}wallAlongX(t,e,n,i,r,o,a,l=[]){const c=new Set([t,e]);for(const u of l)c.add(ee(u.c-u.w/2,t,e)),c.add(ee(u.c+u.w/2,t,e));const h=[...c].sort((u,d)=>u-d);for(let u=0;u<h.length-1;u++){const d=h[u],f=h[u+1];if(f-d<.03)continue;const g=(d+f)/2,_=l.find(p=>g>p.c-p.w/2&&g<p.c+p.w/2),m=f-d;if(!_)this.box(g,n,i,m,r,o,a,{solid:!0});else{_.b>.05&&this.box(g,n,i,m,_.b,o,a,{solid:!0});const p=i+_.t;i+r-p>.05&&this.box(g,n,p,m,i+r-p,o,a,{solid:!0})}}}wallAlongZ(t,e,n,i,r,o,a,l=[]){const c=new Set([t,e]);for(const u of l)c.add(ee(u.c-u.w/2,t,e)),c.add(ee(u.c+u.w/2,t,e));const h=[...c].sort((u,d)=>u-d);for(let u=0;u<h.length-1;u++){const d=h[u],f=h[u+1];if(f-d<.03)continue;const g=(d+f)/2,_=l.find(p=>g>p.c-p.w/2&&g<p.c+p.w/2),m=f-d;if(!_)this.box(n,g,i,o,r,m,a,{solid:!0});else{_.b>.05&&this.box(n,g,i,o,_.b,m,a,{solid:!0});const p=i+_.t;i+r-p>.05&&this.box(n,g,p,o,i+r-p,m,a,{solid:!0})}}}hut(t,e,n,i,r,o,a,l,c="s"){const u=t-n/2,d=t+n/2,f=e-i/2,g=e+i/2,_=1.8,m={w:1.5,b:1.05,t:2.05};this.wallAlongX(u,d,g,o,r,.36,a,c==="s"?[{c:t,w:_,b:0,t:2.25}]:[{c:t,w:m.w,b:m.b,t:m.t}]),this.wallAlongX(u,d,f,o,r,.36,a,c==="n"?[{c:t,w:_,b:0,t:2.25}]:[{c:t,w:m.w,b:m.b,t:m.t}]),this.wallAlongZ(f+.36/2,g-.36/2,u,o,r,.36,a,c==="w"?[{c:e,w:_,b:0,t:2.25}]:[{c:e,w:1.3,b:m.b,t:m.t}]),this.wallAlongZ(f+.36/2,g-.36/2,d,o,r,.36,a,c==="e"?[{c:e,w:_,b:0,t:2.25}]:[{c:e,w:1.3,b:m.b,t:m.t}]),this.box(t,e,o+r,n+.8,.3,i+.8,l,{solid:!0}),this.box(t,e,o+r+.3,n+.34,.18,i+.34,V.roofWhite,{solid:!1}),this.box(t,e,o-.05,n-.3,.1,i-.3,V.concreteDark,{solid:!1}),this.box(t,g,o+2.08,n+.2,.12,.36+.12,V.woodDark,{solid:!1}),this.box(t,f,o+2.08,n+.2,.12,.36+.12,V.woodDark,{solid:!1})}crate(t,e,n,i,r=V.wood){this.box(t,e,n,i,i,i,r),this.box(t,e,n+i,i*1.04,.08,.18,V.woodDark,{solid:!1}),this.box(t,e,n+i,.18,.08,i*1.04,V.woodDark,{solid:!1})}sandbags(t,e,n,i,r){this.box(t,e,n,i,1.1,r,V.sandbag,{cover:"low"});const a=i>=r,l=a?i:r,c=Math.max(2,Math.round(l/.8));for(let h=0;h<c;h++){const u=(h-(c-1)/2)*(l/c);a?this.box(t+u,e,n+1.1,l/c+.06,.22,r*.86,V.sandbagDark,{solid:!1}):this.box(t,e+u,n+1.1,i*.86,.22,l/c+.06,V.sandbagDark,{solid:!1})}}lowWall(t,e,n,i,r,o=V.concrete){r?this.box(t,e,n,i,1.35,.7,o,{cover:"low"}):this.box(t,e,n,.7,1.35,i,o,{cover:"low"});const a=r?[i+.12,.14,.84]:[.84,.14,i+.12];this.box(t,e,n+1.35,a[0],a[1],a[2],V.concreteDark,{solid:!1})}container(t,e,n,i,r=0){if(this.box(t,e,n,5.6,2.6,2.6,i,{rotY:r}),r===0){for(let o=-2;o<=2;o++)this.box(t+o*1,e,n+.2,.16,2.2,2.66,V.metalDark,{solid:!1});this.box(t,e,n+2.6,5.7,.1,2.7,V.metalDark,{solid:!1})}else this.box(t,e,n+2.6,2.7,.1,5.7,V.metalDark,{solid:!1})}barrelMesh(t,e,n,i,r,o=5.5){const a=new mn(.44,.44,1.12,8),l=new fe({color:i,flatShading:!0}),c=new Tt(a,l);if(c.position.set(t,n+.56,e),c.castShadow=!0,c.receiveShadow=!0,this.scene.add(c),r){const h=new Tt(new mn(.455,.455,.16,8),new fe({color:V.yellow,flatShading:!0}));h.position.y=.16,c.add(h),this.explosives.push({x:t,z:e,y:n,radius:o,alive:!0,mesh:c}),this.batcher.addTRS(vr,t,n+.46,e,.9,.08,.9,0)}this.colliders.push({kind:"cyl",x:t,z:e,r:.46,minX:t-.46,maxX:t+.46,minY:n,maxY:n+1.12,minZ:e-.46,maxZ:e+.46,cover:"low"})}canopy(t,e,n,i,r,o){const a=n/2-.4,l=i/2-.4;for(const c of[-1,1])for(const h of[-1,1])this.cyl(t+c*a,e+h*l,r,.28,3.5,V.metal,{cover:"high"});this.box(t,e,r+3.5,n,.32,i,o,{solid:!0}),this.box(t,e,r+3.82,n+.3,.12,i+.3,V.white,{solid:!1}),this.box(t-n/2+.5,e,r+3,.9,.5,i-1.4,V.red,{solid:!1}),this.box(t+n/2-.5,e,r+3,.9,.5,i-1.4,V.red,{solid:!1})}buildTerrain(){const r=new yi(600,420,168,118);r.rotateX(-Math.PI/2);const o=r.attributes.position,a=new Float32Array(o.count*3),l=new Et(V.grass),c=new Et(V.grassDark),h=new Et(V.rock),u=new Et(V.rockDark),d=new Et(14732696),f=new Et(8020032),g=new Et(5216842),_=new Et(4160060),m=new Et(10134938);for(let y=0;y<o.count;y++){const x=o.getX(y),D=o.getZ(y),E=wt(x,D);o.setY(y,E);const T=1,P=(wt(x+T,D)-wt(x-T,D))/(2*T),S=(wt(x,D+T)-wt(x,D-T))/(2*T),M=Math.hypot(P,S),L=new Et,H=.5+.5*Math.sin(x*.11+D*.07);L.copy(l).lerp(c,H*.7),p_(x,D,At[1].x,At[1].z)<2704&&L.lerp(g,.55);const R=Me(x);R<9e3&&Math.abs(D-R)<6.5&&L.lerp(d,.72),Rs(x,D)>.25&&L.lerp(f,.75);const I=Math.hypot(x,D*.96);I<10.4&&I>-1&&L.lerp(m,.45),M>.55&&L.copy(h).lerp(u,Ye((M-.55)*1.2)),kh(x,D)>2&&L.lerp(_,.55),a[y*3]=L.r,a[y*3+1]=L.g,a[y*3+2]=L.b}r.setAttribute("color",new je(a,3)),r.computeVertexNormals();const p=new fe({vertexColors:!0,flatShading:!0}),v=new Tt(r,p);v.receiveShadow=!0,v.name="terrain",this.scene.add(v)}buildWater(){const t=new yi(620,440);t.rotateX(-Math.PI/2);const e=new fe({color:V.water,transparent:!0,opacity:.82,flatShading:!0});this.waterMesh=new Tt(t,e),this.waterMesh.position.y=Cr,this.scene.add(this.waterMesh)}buildSkyDecor(){const t=new fe({color:V.cloud,flatShading:!0}),e=Ec(4242);for(let n=0;n<12;n++){const i=new xe,r=2+Math.floor(e()*2);for(let o=0;o<r;o++){const a=new Tt(new _n(8+e()*7,3.2+e()*1.8,5.5+e()*3),t);a.position.set((o-(r-1)/2)*5.2,e()*1.2,e()*2.5),i.add(a)}i.position.set(-260+e()*520,52+e()*16,-170+e()*340),this.scene.add(i),this.clouds.push({obj:i,speed:.35+e()*.35})}}buildBattleSmoke(){const t=new fe({color:4935509,transparent:!0,opacity:.34,flatShading:!0,depthWrite:!1}),e=new Ya(1,0),n=[[-136,-46],[76,-70],[-78,68],[100,80],[26,104],[-170,82]];for(const[i,r]of n){const o=wt(i,r);for(let a=0;a<4;a++){const l=new Tt(e,t.clone());l.visible=!0,this.scene.add(l),this.smokePuffs.push({mesh:l,baseX:i,baseY:o+.5,baseZ:r,phase:a/4,speed:.085+a%2*.015})}}}buildRoads(){const t=[],e=[],n=[],i=new Et(13806964),r=new Et(12425314);let o=0;for(const c of Fr){const h=Ja(c.pts,2.2),u=c.width/2,d=[];for(let f=0;f<h.length;f++){const g=h[Math.max(0,f-1)],_=h[Math.min(h.length-1,f+1)],m=_.x-g.x,p=_.z-g.z,v=Math.hypot(m,p)||1,y=-p/v,x=m/v;for(const D of[-1,1]){const E=h[f].x+y*u*D,T=h[f].z+x*u*D,P=De(E,T)+.07;t.push(E,P,T);const S=D<0?i:r;e.push(S.r,S.g,S.b),d.push(o++)}}for(let f=0;f<h.length-1;f++){const g=d[f*2],_=d[f*2+1],m=d[(f+1)*2],p=d[(f+1)*2+1];n.push(g,_,m,_,p,m)}}const a=new be;a.setAttribute("position",new Xt(t,3)),a.setAttribute("color",new Xt(e,3)),a.setIndex(n),a.computeVertexNormals();const l=new fe({vertexColors:!0,flatShading:!0});this.roadMesh=new Tt(a,l),this.roadMesh.receiveShadow=!0,this.scene.add(this.roadMesh)}buildBridges(){for(const t of ji){const e=t.deckY;this.box(t.x,t.z,e-.45,t.halfW*2,.45,t.halfL*2,V.concrete,{solid:!1});for(const n of[-1,1])this.box(t.x,t.z+n*(t.halfL-.5),e-.5,t.halfW*1.9,2.6,1.1,V.concreteDark,{solid:!1});for(const n of[-1,1])this.box(t.x+n*(t.halfW-.28),t.z,e,.5,.62,t.halfL*2,V.concreteDark,{cover:"low"});for(const n of[-1,1])this.box(t.x,t.z+n*(t.halfL+t.ramp/2),e-1.4,t.halfW*2,.35,t.ramp+.4,V.woodDark,{solid:!1})}}buildTower(){const{x:t,z:e,baseY:n,height:i,antenna:r}=qe,o=8;for(let a=0;a<o;a++){const l=n+i/o*a,c=i/o,h=pe(1.9,.75,a/(o-1)),u=a%2===0?V.red:V.white;for(const f of[-1,1])for(const g of[-1,1])this.batcher.addTRS(pi,t+f*h,l+c/2,e+g*h,.24,c,.24,u);for(const f of[-1,1])this.batcher.addTRS(pi,t,l+c,e+f*h,h*2,.15,.15,u);for(const f of[-1,1])this.batcher.addTRS(pi,t+f*h,l+c,e,.15,.15,h*2,u);const d=Math.hypot(h*2,c);this.batcher.addTRS(pi,t,l+c/2,e+h,d*.9,.1,.1,V.metalDark,0);for(const f of[-1,1])this.batcher.addTRS(pi,t+f*h,l+c/2,e,.1,.1,d*.9,V.metalDark)}this.box(t,e,n+1.2,6.6,.28,6.6,V.metalDark,{solid:!1}),this.box(t,e,n+8,4.8,.25,4.8,V.metal,{solid:!1}),this.cyl(t,e,n+i,.16,r,V.metal,{solid:!1}),this.cyl(t,e,n+i+r,.08,1.4,V.white,{solid:!1}),this.towerBeaconMat=new Ce({color:16726831}),this.towerBeacon=new Tt(new an(.34,8,6),this.towerBeaconMat),this.towerBeacon.position.set(t,n+i+r+1.5,e),this.scene.add(this.towerBeacon);for(const[a,l,c]of[[1.5,6.5,.4],[-1.4,10.5,-.4],[.5,14.5,1.2]]){const h=new Tt(new _n(1.5,1.1,.28),new fe({color:V.white,flatShading:!0}));h.position.set(t+a,n+l,e+c),this.scene.add(h),this.dishes.push({obj:h,speed:.35})}this.colliders.push({kind:"cyl",x:t,z:e,r:1.5,minX:t-1.5,maxX:t+1.5,minZ:e-1.5,maxZ:e+1.5,minY:n,maxY:n+i,cover:"high"})}buildBase(t){const e=t*(t<0,192),n=t<0?-4:6,i=-t,r=t<0?V.containerBlue:V.containerRed,o=t<0?V.roofBlue:V.roofRed,a=.5,l=e+i*15,c=e-i*13.5;this.box(e,n-15,a,29,2.3,.55,V.concrete,{cover:"high"}),this.box(e,n+15,a,29,2.3,.55,V.concrete,{cover:"high"}),this.wallAlongZ(n-15,n-5.4,l,a,2.3,.55,V.concrete),this.wallAlongZ(n+5.4,n+15,l,a,2.3,.55,V.concrete),this.box(c,n,a,.55,2.3,30,V.concrete,{cover:"high"});for(const d of[-1,1])this.box(l,n+d*5.6,a,1,5.6,1,V.concreteDark);this.box(l,n,a+5.2,.7,.55,12.2,r,{solid:!1}),this.box(l,n,a+5.75,1.2,.35,13,o,{solid:!1});const h=e-i*1.5;this.box(h,n-11.2,a,16,3.1,4.6,V.concreteDark),this.box(h,n-11.2,a+3.1,17,.35,5.4,o,{solid:!0}),this.box(h+i*1.5,n+11.4,a,13.5,2.9,4,V.metalDark),this.box(h+i*1.5,n+11.4,a+2.9,14.6,.3,5,o,{solid:!0}),this.container(e-i*6.2,n-7.8,a,r),this.container(e-i*1,n+7.2,a,V.containerTeal);for(const[d,f]of[[-5,-6],[-3.6,-6.4],[-5.2,-4.6]])this.crate(e+i*d,n+f,a,1);this.sandbags(l+i*4.2,n-5.6,a,2.8,1),this.sandbags(l+i*4.2,n+5.6,a,2.8,1),this.barrelMesh(e+i*9.4,n-7.8,a,V.red,!0,5.6),this.cyl(e,n,a,.14,10.5,V.metal,{solid:!1});const u=new Tt(new _n(2.4,1.3,.08),new fe({color:r,flatShading:!0}));u.position.set(e+1.3,a+9.6,n),this.scene.add(u)}buildCheckpoint(){const t=At[0].x,e=At[0].z,n=.5;this.hut(t-.5,-16.2,15,7,3.4,n,V.concrete,V.roofBlue,"s"),this.box(t-1,4.8,n,9.2,3,5.8,V.concreteDark),this.box(t-1,4.8,n+3,10.2,.34,6.8,V.roofBlue,{solid:!0});const i=(e<-50,-96);this.box(i,e-7.2,n,1,5.4,1,V.concreteDark),this.box(i,e+7.2,n,1,5.4,1,V.concreteDark),this.box(i,e,n+5,.8,.55,15.4,V.blue,{solid:!1}),this.box(i,e,n+5.55,1.4,.28,16.2,V.roofBlue,{solid:!1}),this.box(t+11,e-6.8,n,2.2,2.5,2.2,V.concrete),this.box(t+11,e+6.8,n,2.2,2.5,2.2,V.concrete),this.box(t-19,e+7.4,n,2.2,2.5,2.2,V.concrete),this.lowWall(t+15,e+7.6,n,5.2,!0),this.lowWall(t+15,e-7.6,n,5.2,!0),this.sandbags(t-8,e-6.6,n,3.4,1),this.sandbags(t-10,e+7.4,n,3.4,1),this.sandbags(t+6,e+8,n,3,1),this.container(t-19.5,e-8.2,n,V.containerBlue),this.container(t+19.5,e+9,n,V.containerTeal);for(const[r,o]of[[-4,3],[-2.4,3.2],[-9,9],[8,-4.2]])this.crate(t+r,e+o,n,1.05);this.barrelMesh(t-5.5,e+8.4,n,V.red,!0,6),this.barrelMesh(t+12.5,e+9.2,n,V.red,!0,6),this.barrelMesh(t-22.5,e+6.2,n,V.orange,!1),this.barrelMesh(t+22,e-6,n,V.orange,!1)}buildGasStation(){const t=At[3].x,e=At[3].z,n=.5;this.hut(t-.5,e-8.6,14,7,3.3,n,V.brick,V.roofRed,"s"),this.canopy(t,e+8.2,10.5,6.4,n,V.roofRed),this.box(t-2.4,e+8.2,n,1.2,1.5,1.9,V.yellow),this.box(t+2.4,e+8.2,n,1.2,1.5,1.9,V.yellow),this.cyl(t-2.4,e+8.2,n+1.5,.16,1.15,V.metalDark,{solid:!1}),this.cyl(t+2.4,e+8.2,n+1.5,.16,1.15,V.metalDark,{solid:!1});const i=t-15;this.box(i,e-7,n,1,5.4,1,V.concreteDark),this.box(i,e+7,n,1,5.4,1,V.concreteDark),this.box(i,e,n+5,.8,.55,15,V.red,{solid:!1}),this.box(i,e,n+5.55,1.4,.28,15.8,V.roofRed,{solid:!1}),this.box(t-19,e+8,n,2.2,2.5,2.2,V.concrete),this.box(t-19,e-6.6,n,2.2,2.5,2.2,V.concrete),this.box(t+11,e-5.6,n,2.2,2.5,2.2,V.concrete),this.cyl(t+11.5,e+10.6,n,1.7,3.2,V.metal,{cover:"high"}),this.cyl(t+15.2,e+9.2,n,1.5,2.8,V.metalDark,{cover:"high"}),this.lowWall(t-14,e-7.8,n,4.8,!0),this.lowWall(t+12.5,e-4.6,n,4.4,!0),this.sandbags(t+7.5,e+4.2,n,3,1),this.sandbags(t-8,e+2.8,n,3.4,1),this.sandbags(t+4,e-4.2,n,3.2,1),this.container(t+19.5,e+5.2,n,V.containerRed),this.container(t-19,e-8.8,n,V.containerTeal);for(const[r,o]of[[6.5,6],[8,6.3],[-6.4,3.8],[16,-1.6]])this.crate(t+r,e+o,n,1.05);this.barrelMesh(t+5.2,e+11.4,n,V.red,!0,6.5),this.barrelMesh(t-6.4,e+7.6,n,V.red,!0,6),this.barrelMesh(t+17,e+11.8,n,V.orange,!1),this.barrelMesh(t-15.6,e+9.4,n,V.orange,!1),this.cyl(t-12.5,e+3.4,n,.14,4.4,V.metal,{solid:!1}),this.box(t-12.5,e+3.4,n+4.2,2.4,1.2,.22,V.red,{solid:!1})}buildHillTop(){const t=Si.topY,e=new Tt(new mn(10.9,11,.22,36),new fe({color:V.concreteDark,flatShading:!0}));e.position.set(0,t-.04,0),e.receiveShadow=!0,this.scene.add(e);const n=new Tt(new ii(10.3,11.2,40),new fe({color:V.concrete,flatShading:!0,side:Ie}));n.rotation.x=-Math.PI/2,n.position.set(0,t+.1,0),this.scene.add(n),this.hut(-4.2,-4.2,6.6,5.2,3,t,V.concrete,V.roofWhite,"s");for(const[i,r,o,a]of[[-8.8,2.2,3.6,!1],[8.8,-2.2,3.6,!1],[-3.4,8.4,4.4,!0],[4.8,-8.2,4,!0]])this.lowWall(i,r,t,o,a);this.sandbags(-8.6,-3.4,t,3,1),this.sandbags(7.8,4.2,t,3.2,1),this.sandbags(1.8,8.6,t,2.8,1);for(const[i,r]of[[6.2,-5.8],[7.4,-5.4],[5.2,6.2],[-8.8,3.4],[2,-8.2]])this.crate(i,r,t,.95);this.barrelMesh(4.8,.2,t,V.red,!0,6),this.barrelMesh(-1.2,6.2,t,V.orange,!1);for(let i=0;i<8;i++){const r=i/8*Math.PI*2+.3;this.batcher.addTRS(pi,Math.cos(r)*11.6,t-.15,Math.sin(r)*11.6,1.7,.8,1.2,V.rock,r)}}buildSouthFarm(){const t=Kn.x,e=Kn.z,n=.5;this.hut(t-10,e-4,9.2,6,3.7,n,V.warehouseWood,V.roofRed,"e"),this.hut(t+10,e+2,7.4,5.2,3.2,n,V.warehouseWoodDark,V.roofWhite,"w"),this.cyl(t-5.6,e+7,n,2.1,6.6,V.metal,{cover:"high"}),this.batcher.addTRS(o_,t-5.6,n+7.2,e+7,4.6,1.8,4.6,V.roofRed),this.lowWall(t-3.2,e-7.2,n,4.4,!0,V.rock),this.lowWall(t+3.2,e+6.6,n,4.6,!0,V.rock),this.sandbags(t+1.8,e-3.2,n,3,1),this.sandbags(t-2,e+3.6,n,3.2,1);for(const[i,r]of[[.6,1.2],[2.2,.6],[-2.4,-2.6],[4.8,-4.4],[-4.6,2.2]])this.crate(t+i,e+r,n,1,V.sandbag);this.barrelMesh(t+3.6,e-.2,n,V.red,!0,5.8),this.barrelMesh(t-6.8,e-6.2,n,V.orange,!1)}buildMidCover(){for(const t of[-1,1]){const e=wt(t*38,-44);this.box(t*38,-44,e,2.8,2,1.6,V.rock,{rotY:.25*t}),this.sandbags(t*42.4,-48.4,wt(t*42.4,-48.4),3.2,1),this.crate(t*34.6,-47.2,wt(t*34.6,-47.2),1.05),this.sandbags(t*34,-40.2,wt(t*34,-40.2),2.6,1);const n=wt(t*38,44);this.lowWall(t*38,44,n,5.4,!0),this.sandbags(t*43.2,47.6,wt(t*43.2,47.6),3.2,1),this.barrelMesh(t*33.4,47,wt(t*33.4,47),t<0?V.orange:V.red,t>0,5.2);const i=wt(t*62,-21);this.lowWall(t*62,-21,i,4.6,!0),this.sandbags(t*66.5,-24.2,wt(t*66.5,-24.2),2.8,1);const r=wt(t*62,22);this.lowWall(t*62,22,r,4.6,!0),this.crate(t*66.4,19.4,wt(t*66.4,19.4),1.05),this.container(t*76,15.2,wt(t*76,15.2),t<0?V.containerBlue:V.containerRed)}}buildOuterCover(){for(const t of[-1,1]){const e=wt(t*150,-70);this.box(t*150,-70,e,3.2,2.2,2,V.rock,{rotY:.3*t}),this.sandbags(t*145,-75,wt(t*145,-75),3.2,1),this.crate(t*155,-66,wt(t*155,-66),1.1),this.barrelMesh(t*158,-62,wt(t*158,-62),V.red,!0,5.4),t*12+At[1].x;const n=wt(t*155,66);this.lowWall(t*155,66,n,4.4,!1),this.sandbags(t*150.5,70.5,wt(t*150.5,70.5),2.8,1),this.crate(t*159,62,wt(t*159,62),1),this.sandbags(t*132,2.4,wt(t*132,2.4),3,1),this.crate(t*134,-2.4,wt(t*134,-2.4),1);for(const i of ji){if(Math.sign(i.x)!==t)continue;const r=i.z-i.halfL-i.ramp-1.4,o=i.z+i.halfL+i.ramp+1.4;this.sandbags(i.x+t*(i.halfW+1.4),r,wt(i.x+t*(i.halfW+1.4),r),2.6,1),this.sandbags(i.x-t*(i.halfW+1.2),o,wt(i.x-t*(i.halfW+1.2),o),2.6,1)}}}buildTrenchProps(){for(const t of zr)for(const e of[0,1]){const n=t.pts[e===0?t.pts.length-1:0],i=wt(n[0],n[1]);this.isBlocked(n[0]+2,n[1],.8,i)||this.sandbags(n[0]+2,n[1],i,2.4,.9)}}buildPlazas(){const t=new fe({color:V.concrete,flatShading:!0});for(const n of At){if(n.id==="C")continue;const i=8.4,r=new Tt(new Ds(i,28),t);r.rotation.x=-Math.PI/2,r.position.set(n.x,n.y+.045,n.z),r.receiveShadow=!0,this.scene.add(r)}const e=new Tt(new Ds(7.5,24),new fe({color:12165754,flatShading:!0}));e.rotation.x=-Math.PI/2,e.position.set(Kn.x,.55,Kn.z),e.receiveShadow=!0,this.scene.add(e)}finalizeStatic(){this.staticMesh=this.batcher.build(),this.staticMesh.name="static-batched",this.scene.add(this.staticMesh)}buildPointVisuals(){At.forEach(t=>{const e=t.y+.09,n=new ii(Sn-.5,Sn,56);n.rotateX(-Math.PI/2);const i=new Ce({color:V.ringNeutral,transparent:!0,opacity:.95,depthWrite:!1}),r=new Tt(n,i);r.position.set(t.x,e,t.z),r.renderOrder=2,this.scene.add(r);const o=new Ds(Sn-.5,48);o.rotateX(-Math.PI/2);const a=new Ce({color:V.ringNeutral,transparent:!0,opacity:.16,depthWrite:!1}),l=new Tt(o,a);l.position.set(t.x,e-.01,t.z),l.renderOrder=1,this.scene.add(l);const c=new Ce({color:bs[_t],transparent:!0,opacity:.95,depthWrite:!1,side:Ie}),h=new Tt(new be,c);h.position.set(t.x,e+.03,t.z),h.renderOrder=3,h.visible=!1,this.scene.add(h);const u=9.4;this.batcher.addTRS(vr,t.x,t.y+u/2,t.z,.2,u,.2,V.metal),this.batcher.addTRS(vr,t.x,t.y+.21,t.z,.72,.42,.72,V.concreteDark);const d=new fe({color:V.yellow,flatShading:!0}),f=new Tt(new an(.22,8,6),d);f.position.set(t.x,t.y+u+.12,t.z),this.scene.add(f);const g=new yi(2.9,1.75,8,3);g.translate(1.45,0,0);const _=new fe({color:V.neutralFlag,flatShading:!0,side:Ie}),m=new Tt(g,_);m.castShadow=!0;const p=new xe;p.position.set(t.x,t.y+1,t.z),p.add(m),this.scene.add(p);const v=u_(t.id);v.position.set(t.x,t.y+u+2.1,t.z),this.scene.add(v);const y=g.attributes.position,x=new Float32Array(y.array.length);x.set(y.array),this.pointVisuals.push({ringMat:i,discMat:a,progMesh:h,progMat:c,progFrac:-1,progTeam:-1,carrier:p,flagMat:_,flagGeo:g,flagBase:x,finialMat:d,baseY:t.y,ringY:e})})}buildScatter(){const t=Ec(20261222),e=[],n=[],i=(R,U,I)=>{if(!Ze(R,U,Math.max(2.6,I)))return!0;for(const k of At)if(Math.hypot(R-k.x,U-k.z)<14+I)return!0;if(Math.hypot(R-Kn.x,U-Kn.z)<13+I||Math.hypot(R+192,U+4)<18||Math.hypot(R-192,U-6)<18||Rc(R,U)<3.6+I)return!0;const z=Me(R);if(z<9e3&&Math.abs(U-z)<9.5+I||Rs(R,U)>.02)return!0;for(const k of Nr)if(Math.abs(R-k.x)<k.halfW+4&&Math.abs(U-Me(R))<11)return!0;for(const k of ji)if(Math.abs(R-k.x)<k.halfW+2.5&&Math.abs(U-k.z)<k.halfL+k.ramp+2.5)return!0;return!1},r=(R,U,I)=>{if(i(R,U,I))return!1;const z=wt(R,U);if(this.isBlocked(R,U,.9+I,z))return!1;for(const k of e)if(Math.hypot(k.x-R,k.z-U)<2.8)return!1;return!0},o=(R,U,I,z)=>{const k=wt(R,U);e.push({x:R,z:U,s:I,variant:z}),this.colliders.push({kind:"cyl",x:R,z:U,r:.5*I,minX:R-.5*I,maxX:R+.5*I,minZ:U-.5*I,maxZ:U+.5*I,minY:k,maxY:k+2.6*I,cover:"low"})},a=(R,U,I,z,k)=>{const G=wt(R,U);n.push({x:R,z:U,r:I,sy:z,variant:k}),this.colliders.push({kind:"cyl",x:R,z:U,r:I*.85,minX:R-I*.85,maxX:R+I*.85,minZ:U-I*.85,maxZ:U+I*.85,minY:G-.35*I,maxY:G+I*.95*z,cover:"high"})};for(let R=0;R<240;R++){const U=t()*Math.PI*2,I=12+t()*34,z=At[1].x+Math.cos(U)*I,k=At[1].z+Math.sin(U)*I*.95;r(z,k,.4)&&o(z,k,.85+t()*.35,t()<.5?0:1)}const l=[[28,-98,7,8],[36,-74,6,7],[44,-104,6,6],[18,-112,5,5],[58,-86,6,6],[66,-60,5,6],[76,-98,5,5],[98,-74,6,7],[128,-60,5,6],[152,-88,6,7],[168,-44,5,5],[142,-114,5,5],[122,24,5,6],[162,78,6,6],[120,104,6,6],[80,108,5,6],[52,56,4.5,4],[188,46,4,4],[92,-18,4,4],[70,44,4.5,4],[106,34,4.5,4],[40,20,4,4],[64,-4,4,4]];for(const[R,U,I,z]of l)for(const k of[-1,1])for(let G=0;G<z;G++){const Q=k*(R+(t()-.5)*I*2),et=U+(t()-.5)*I*2;r(Q,et,.4)&&o(Q,et,.82+t()*.4,t()<.5?0:1)}for(let R=0;R<900&&e.length<170;R++){const U=(t()*2-1)*208,I=(t()*2-1)*146;r(U,I,.9)&&o(U,I,.8+t()*.45,t()<.5?0:1)}const c=[[-30,-76,1.5,1],[0,-98,1.4,.9],[-34,-92,1.2,1.1],[-2,-74,1.1,.85],[42,-46,1.5,1],[-42,-46,1.5,1],[46,46,1.4,.95],[-46,46,1.4,.95],[18,-34,1.3,.9],[-18,-34,1.3,.9],[26,34,1.2,1],[-26,34,1.2,1]];for(const[R,U,I,z]of c)Ze(R,U,2.4)&&Rc(R,U)>3.5&&!this.isBlocked(R,U,.8,wt(R,U))&&Rs(R,U)<.05&&a(R,U,I,z,t()<.5?0:1);for(let R=0;R<700&&n.length<72;R++){const U=(t()*2-1)*200,I=(t()*2-1)*140;if(i(U,I,1.2)||this.isBlocked(U,I,1.4,wt(U,I)))continue;let z=!1;for(const k of At)Math.hypot(U-k.x,I-k.z)<12&&(z=!0);z||a(U,I,.7+t()*.75,.75+t()*.35,t()<.5?0:1)}for(const[R,U,I,z]of[[-30,-92,3.4,.5],[-4,-84,3,-.4],[-26,-70,3.2,1],[-8,-98,2.8,.2]]){const k=wt(R,U);Ze(R,U,2)&&!this.isBlocked(R,U,1.2,k)&&this.box(R,U,k,I,.65,.6,V.woodDark,{rotY:z,cover:"low"})}this.treeCount=e.length,this.rockCount=n.length;const h=new fe({color:16777215,flatShading:!0}),u=new mn(1,1,1,6),d=new wo(u,h,e.length),f=new Hs(1,1,7).toNonIndexed(),g=d_([[1.75,2.3,2],[1.35,1.9,3.15],[.95,1.5,4.25]],f),_=new wo(g,h,e.length),m=new se,p=new Tn,v=new Et,y=new Et(V.treeLeaf),x=new Et(V.treeLeaf2),D=new Et(V.treeTrunk);e.forEach((R,U)=>{const I=wt(R.x,R.z);m.compose(new C(R.x,I+1*R.s,R.z),p,new C(.26*R.s,2*R.s,.26*R.s)),d.setMatrixAt(U,m),d.setColorAt(U,D),m.compose(new C(R.x,I,R.z),p,new C(R.s,R.s,R.s)),_.setMatrixAt(U,m),_.setColorAt(U,v.copy(R.variant===0?y:x))});for(const R of[d,_])R.castShadow=!0,R.receiveShadow=!0,R.frustumCulled=!1,R.instanceMatrix.needsUpdate=!0,R.instanceColor&&(R.instanceColor.needsUpdate=!0),this.scene.add(R);const E=new Xa(1,0),T=E.index?E.toNonIndexed():E,P=new fe({color:16777215,flatShading:!0}),S=new wo(T,P,n.length),M=new Et(V.rock),L=new Et(V.rockDark),H=new He;n.forEach((R,U)=>{const I=wt(R.x,R.z);p.setFromEuler(H.set(0,U*1.73+R.r,0)),m.compose(new C(R.x,I+R.r*.35*R.sy,R.z),p,new C(R.r,R.r*.72*R.sy,R.r)),S.setMatrixAt(U,m),S.setColorAt(U,v.copy(R.variant===0?M:L))}),p.identity(),S.castShadow=!0,S.receiveShadow=!0,S.frustumCulled=!1,S.instanceMatrix.needsUpdate=!0,S.instanceColor&&(S.instanceColor.needsUpdate=!0),this.scene.add(S)}buildCoverPoints(){const t=new C,e=new C,n=(i,r,o,a)=>{if(!Ze(i,r,3.2))return;const l=wt(i,r);if(Is(i,r)!==null||Rs(i,r)>.12||Math.abs(l-o)>4.5||this.isBlocked(i,r,.46,l))return;const h=o-l;if(h<.95||h>5)return;const u=this.colliders[a],d=u.kind==="box"?(u.minX+u.maxX)/2:u.x,f=u.kind==="box"?(u.minZ+u.maxZ)/2:u.z;let g=i-d,_=r-f;const m=Math.hypot(g,_)||1;g/=m,_/=m,t.set(i,l+1,r),e.set(d,l+1,f);const p=Math.hypot(d-i,f-r);if(!(p<.2)&&(Tc.subVectors(e,t).multiplyScalar(1/p),!!this.raycast(t,Tc,p+.7))){for(const v of this.coverPoints)if(Math.hypot(v.x-i,v.z-r)<.9)return;this.coverPoints.push({x:i,y:l,z:r,stance:h>=1.9?1:0,coverIdx:a,nx:g,nz:_})}};this.colliders.forEach((i,r)=>{if(i.kind==="box"){const o=i.maxX-i.minX,a=i.maxZ-i.minZ,l=i.maxY-i.minY;if(l<.95||l>7||o<.7||a<.7)return;const c=wt((i.minX+i.maxX)/2,(i.minZ+i.maxZ)/2);if(i.minY-c>2.6||i.maxY-i.minY<.05)return;const h=.64;n((i.minX+i.maxX)/2,i.minZ-h,i.maxY,r),n((i.minX+i.maxX)/2,i.maxZ+h,i.maxY,r),n(i.minX-h,(i.minZ+i.maxZ)/2,i.maxY,r),n(i.maxX+h,(i.minZ+i.maxZ)/2,i.maxY,r)}else{const o=i.maxY-i.minY;if(i.r<.4||o<1.25||o>7)return;const a=wt(i.x,i.z);if(i.minY-a>2.6)return;for(let l=0;l<4;l++){const c=l/4*Math.PI*2+.4;n(i.x+Math.cos(c)*(i.r+.66),i.z+Math.sin(c)*(i.r+.66),i.maxY,r)}}})}setCloudsHidden(t){this.cloudsHidden=t;for(const e of this.clouds)e.obj.visible=!t}update(t){for(const e of this.pointVisuals){const n=e.flagGeo.attributes.position,i=e.flagBase;for(let r=0;r<n.count;r++){const o=i[r*3],a=i[r*3+1],l=o/2.9;n.setZ(r,Math.sin(o*2.4-t*7.5)*.2*l+Math.sin(a*3.2+t*4.6)*.05*l)}n.needsUpdate=!0,e.flagGeo.computeVertexNormals()}for(const e of this.dishes)e.obj.rotation.y=t*e.speed;if(!this.cloudsHidden)for(const e of this.clouds)e.obj.position.x+=e.speed*.016,e.obj.position.x>276&&(e.obj.position.x=-276);this.waterMesh.position.y=Cr+Math.sin(t*1.3)*.015;for(const e of this.smokePuffs){const n=(e.phase+t*e.speed)%1;e.mesh.position.set(e.baseX+Math.sin(t*.9+e.phase*6)*.8+n*5.2,e.baseY+n*18,e.baseZ+Math.cos(t*.7+e.phase*5)*.6+n*1.4),e.mesh.scale.setScalar(.8+n*2.9),e.mesh.rotation.y=t*.4+e.phase*4;const i=e.mesh.material;i.opacity=Math.sin(n*Math.PI)*.4}if(this.towerBeaconMat){const e=.5+.5*Math.sin(t*3.4);this.towerBeaconMat.color.setRGB(1,.12+.26*e,.08),this.towerBeacon.scale.setScalar(.38+.22*e)}}setPointVisual(t,e,n,i,r){const o=this.pointVisuals[t];if(!o)return;const a=e>.02?_t:e<-.02?It:-1,l=a===_t?bs[_t]:a===It?bs[It]:V.ringNeutral,c=.5+.5*Math.sin(r*7);i?(o.ringMat.color.setHex(c>.5?16765503:16777215),o.discMat.color.setHex(16765503),o.discMat.opacity=.14+c*.12):(o.ringMat.color.setHex(l),o.discMat.color.setHex(l),o.discMat.opacity=.13+(n!==null?.05*c+.04:0));const h=Math.abs(e);o.carrier.position.y=o.baseY+1+h*6;const u=a===_t?gc[_t]:a===It?gc[It]:V.neutralFlag;if(o.flagMat.color.setHex(u),o.finialMat.color.setHex(a===-1?V.yellow:bs[a]),n===null)o.progMesh.visible=!1;else{const f=n===_t?(e+1)/2:(1-e)/2;if(Math.abs(f-o.progFrac)>.012||o.progTeam!==n){o.progFrac=f,o.progTeam=n,o.progMesh.geometry.dispose();const g=Ye(f),_=new ii(Sn+.12,Sn+.62,56,1,Math.PI/2,Math.max(.02,g*Math.PI*2));_.rotateX(-Math.PI/2),o.progMesh.geometry=_}o.progMat.color.setHex(bs[n]),o.progMesh.visible=!0}}ground(t,e){return De(t,e)}support(t,e,n){let i=De(t,e);for(const o of this.colliders){if(o.maxY<=i+.02||o.maxY>n+.45)continue;let a=!1;if(o.kind==="box")a=t>=o.minX-.12&&t<=o.maxX+.12&&e>=o.minZ-.12&&e<=o.maxZ+.12;else{const l=t-o.x,c=e-o.z,h=o.r+.12;a=l*l+c*c<=h*h}a&&(i=o.maxY)}const r=Is(t,e);return r!==null&&(i=Math.max(i,r)),i}resolveCircle(t,e,n){const i=Ur(t.x,t.z,n+.2);if(i.moved){const r=i.x-t.x,o=i.z-t.z,a=Math.hypot(r,o)||1;t.x=i.x,t.z=i.z;const l=e.x*(r/a)+e.z*(o/a);l<0&&(e.x-=l*(r/a),e.z-=l*(o/a))}for(let r=0;r<2;r++)for(const o of this.colliders)if(!(t.y+1.55<o.minY||t.y+.45>o.maxY))if(o.kind==="box"){const a=ee(t.x,o.minX,o.maxX),l=ee(t.z,o.minZ,o.maxZ),c=t.x-a,h=t.z-l,u=c*c+h*h;if(u>=n*n)continue;if(u>1e-8){const d=Math.sqrt(u),f=c/d,g=h/d,_=n-d+.001;t.x+=f*_,t.z+=g*_;const m=e.x*f+e.z*g;m<0&&(e.x-=m*f,e.z-=m*g)}else{const d=t.x-o.minX,f=o.maxX-t.x,g=t.z-o.minZ,_=o.maxZ-t.z,m=Math.min(d,f,g,_);m===d?t.x=o.minX-n-.001:m===f?t.x=o.maxX+n+.001:m===g?t.z=o.minZ-n-.001:t.z=o.maxZ+n+.001}}else{const a=t.x-o.x,l=t.z-o.z,c=o.r+n,h=a*a+l*l;if(h>=c*c)continue;const u=Math.sqrt(h)||1e-4,d=a/u,f=l/u,g=c-u+.001;t.x+=d*g,t.z+=f*g;const _=e.x*d+e.z*f;_<0&&(e.x-=_*d,e.z-=_*f)}}isBlocked(t,e,n,i){for(const r of this.colliders)if(!(i+1.55<r.minY||i+.45>r.maxY))if(r.kind==="box"){if(t>r.minX-n&&t<r.maxX+n&&e>r.minZ-n&&e<r.maxZ+n)return!0}else{const o=t-r.x,a=e-r.z,l=r.r+n;if(o*o+a*a<l*l)return!0}return!1}raycast(t,e,n){let i=null,r=n;for(const a of this.colliders){const l=Lc(t,e,a,r);l&&l.t<r&&(r=l.t,i=a.cover?{...l,cover:a.cover}:l)}for(const a of this.rayExtra){const l=Lc(t,e,a,r);l&&l.t<r&&(r=l.t,i=a.cover?{...l,cover:a.cover}:l)}const o=h_(t,e,r);return o&&o.t<r&&(r=o.t,i=o),i}blockedLOS(t,e){const n=e.x-t.x,i=e.y-t.y,r=e.z-t.z,o=Math.hypot(n,i,r);if(o<.01)return!1;const a=new C(n/o,i/o,r/o),l=this.raycast(t,a,o-.5);return l!==null&&l.t<o-.5}debugInfo(){return{towerTopY:qe.baseY+qe.height,towerAntennaTopY:qe.baseY+qe.height+qe.antenna+.7,towerPos:[qe.x,qe.z],hillTopY:Math.round(wt(0,0)*100)/100,cloudsVisible:!this.cloudsHidden,clouds:this.clouds.length,trees:this.treeCount,rocks:this.rockCount,staticTris:this.batcher.tris,roads:Fr.length,navNodes:gn.length,coverPoints:this.coverPoints.length,coverHigh:this.coverPoints.filter(t=>t.stance===1).length,coverLow:this.coverPoints.filter(t=>t.stance===0).length,fords:Nr.map(t=>({x:t.x,halfW:t.halfW,bedY:Math.round(wt(t.x,Me(t.x))*100)/100})),trenches:zr.length,trenchesInput:Hh.length,mounds:Ka.map(t=>({x:t.x,z:t.z,h:t.h,topY:Math.round(wt(t.x,t.z)*100)/100})),terracing:{top:Math.round(wt(0,0)*100)/100,mid:Math.round(wt(16.5,0)*100)/100,low:Math.round(wt(25.5,0)*100)/100,foot:Math.round(wt(36,0)*100)/100},bridges:ji.map(t=>({name:t.name,x:t.x,z:Math.round(t.z*10)/10,halfW:t.halfW,deckY:Is(t.x,t.z)})),waterY:Cr,streamSamples:[-190,-156,-124,-84,-64,64,84,124,156,190].map(t=>[t,Me(t)>9e3?9999:Math.round(Me(t)*10)/10]),staticMeshTris:this.staticMesh?this.batcher.tris:0,roadMesh:this.roadMesh!==null,playPoly:Ue.length,playArea:Math.round(Zg()),playBounds:{...Bh},points:At.map(t=>({id:t.id,x:t.x,y:t.y,z:t.z})),bases:[Cc.W,Cc.E],explosives:this.explosives.length,streamSpan:Ta}}}function p_(s,t,e,n){return(s-e)*(s-e)+(t-n)*(t-n)}const Xe={rifle:{id:"rifle",name:"玩具全自动步枪",short:"步枪",auto:!0,damage:26,headMult:2.2,fireInterval:.1,magSize:30,reloadTime:1.8,spreadHip:.034,spreadAds:.004,recoil:.0105,adsFov:38,range:150,falloffStart:25,falloffEnd:65,falloffMin:.73,sfx:"rifle",tracerColor:16769658,tracerSpeed:330},pistol:{id:"pistol",name:"快切手枪",short:"手枪",auto:!1,damage:34,headMult:2.2,fireInterval:.2,magSize:12,reloadTime:1.35,spreadHip:.026,spreadAds:.006,recoil:.02,adsFov:45,range:110,falloffStart:14,falloffEnd:34,falloffMin:.65,sfx:"pistol",tracerColor:16773552,tracerSpeed:260}},m_=16751210,g_=new C(0,0,1),jn=new C,Aa=new C;class __{tracers=[];particles=[];flashes=[];tracerCursor=0;particleCursor=0;boxGeo=new _n(1,1,1);sphereGeo=new an(1,10,8);ringGeo;constructor(t){this.ringGeo=new ii(.82,1,36),this.ringGeo.rotateX(-Math.PI/2);for(let e=0;e<ws;e++){const n=new Ce({color:16769658,transparent:!0,opacity:1,blending:Rr,depthWrite:!1}),i=new Tt(this.boxGeo,n);i.visible=!1,i.frustumCulled=!1,t.add(i),this.tracers.push({mesh:i,mat:n,active:!1,start:new C,dir:new C(0,0,-1),dist:0,t:0,speed:300,len:7,life:.12,width:.08})}for(let e=0;e<vc;e++){const n=new Ce({color:16777215,transparent:!0,opacity:1,depthWrite:!1}),i=new Tt(this.boxGeo,n);i.visible=!1,t.add(i),this.particles.push({mesh:i,mat:n,active:!1,vel:new C,life:0,maxLife:1,gravity:16,size:.1,spin:0,rot:new He})}for(let e=0;e<24;e++){const n=e%3===2,i=new Ce({color:16753722,transparent:!0,opacity:0,blending:Rr,depthWrite:!1,side:Ie}),r=new Tt(n?this.ringGeo:this.sphereGeo,i);r.visible=!1,t.add(r),this.flashes.push({mesh:r,mat:i,active:!1,t:0,dur:.35,from:.5,to:4,follow:null})}}spawnTracer(t,e,n,i=320,r=.08){jn.subVectors(e,t);const o=jn.length();if(o<1.2)return;jn.multiplyScalar(1/o);let a=null;for(let l=0;l<ws;l++){const c=this.tracers[(this.tracerCursor+l)%ws];if(!c.active){a=c,this.tracerCursor=(this.tracerCursor+l+1)%ws;break}}a||(a=this.tracers[this.tracerCursor],this.tracerCursor=(this.tracerCursor+1)%ws),a.active=!0,a.start.copy(t),a.dir.copy(jn),a.dist=o,a.t=0,a.speed=i,a.len=Math.min(11,Math.max(4,o*.42)),a.life=(o+a.len)/i+.02,a.width=r,a.mat.color.setHex(n),a.mat.opacity=1,a.mesh.visible=!0,a.mesh.quaternion.setFromUnitVectors(g_,jn),a.mesh.scale.set(r,r,1),a.mesh.position.copy(t)}spawnBurst(t,e,n,i,r,o,a=16,l){for(let c=0;c<n;c++){const h=this.particles[this.particleCursor];this.particleCursor=(this.particleCursor+1)%vc,h.active=!0,h.mat.color.setHex(e),h.mat.opacity=1,h.mesh.visible=!0,h.mesh.position.copy(t);const u=Math.random()*Math.PI*2,d=Math.random();h.vel.set(Math.cos(u)*i*(.4+Math.random()*.6),d*i*.9,Math.sin(u)*i*(.4+Math.random()*.6)),l&&h.vel.addScaledVector(l,.6),h.life=o*(.6+Math.random()*.5),h.maxLife=h.life,h.gravity=a,h.size=r*(.6+Math.random()*.7),h.spin=Ut(-8,8),h.rot.set(Math.random()*3,Math.random()*3,Math.random()*3),h.mesh.scale.setScalar(h.size),h.mesh.rotation.copy(h.rot)}}spawnExplosion(t,e){const n=this.getFlash();n&&(n.active=!0,n.t=0,n.dur=.22,n.from=.45,n.to=e*.24,n.follow=t,n.mesh.visible=!0,n.mesh.position.copy(t),n.mesh.scale.setScalar(n.from),n.mat.color.setHex(16742938),n.mat.opacity=.92);const i=this.getFlash();i&&(i.active=!0,i.t=0,i.dur=.13,i.from=.35,i.to=e*.15,i.follow=t,i.mesh.visible=!0,i.mesh.position.copy(t),i.mesh.scale.setScalar(i.from),i.mat.color.setHex(16775126),i.mat.opacity=1);const r=this.getFlash();r&&(r.active=!0,r.t=0,r.dur=.28,r.from=.6,r.to=e*.56,r.follow=t,r.mesh.visible=!0,r.mesh.position.set(t.x,t.y-.15,t.z),r.mesh.scale.setScalar(r.from),r.mat.color.setHex(13218954),r.mat.opacity=.42),this.spawnBurst(t,16762941,16,12.5,.15,.65,22),this.spawnBurst(t,16739098,12,8.5,.24,.52,14);const o=t.clone();o.y+=.65,this.spawnBurst(o,3882306,14,3.8,.72,1.85,-1.8),this.spawnBurst(o,7304316,10,4.6,.58,1.5,-1.2),this.spawnBurst(t,V.woodDark,10,8.5,.16,.95,24)}getFlash(){for(const t of this.flashes)if(!t.active)return t;return null}update(t){for(const e of this.tracers){if(!e.active)continue;e.t+=t;const n=e.t*e.speed,i=Math.min(n,e.dist),r=Math.max(0,n-e.len);if(i-r<.08||e.t>e.life){e.active=!1,e.mesh.visible=!1;continue}Aa.copy(e.start).addScaledVector(e.dir,(i+r)*.5),e.mesh.position.copy(Aa),e.mesh.scale.set(e.width,e.width,i-r),e.mat.opacity=Math.min(1,(e.life-e.t)/.035)}for(const e of this.particles)if(e.active){if(e.life-=t,e.life<=0){e.active=!1,e.mesh.visible=!1;continue}e.vel.y-=e.gravity*t,e.mesh.position.addScaledVector(e.vel,t),e.mesh.rotation.x+=e.spin*t,e.mesh.rotation.y+=e.spin*.7*t,e.mat.opacity=Math.min(1,e.life/(e.maxLife*.55))}for(const e of this.flashes){if(!e.active)continue;e.t+=t;const n=e.t/e.dur;if(n>=1){e.active=!1,e.mesh.visible=!1;continue}const i=1-(1-n)*(1-n);e.mesh.scale.setScalar(e.from+(e.to-e.from)*i),e.mat.opacity=(1-n)*(1-n)*.95,e.follow&&e.mesh.geometry===this.sphereGeo&&e.mesh.position.copy(e.follow)}}clear(){for(const t of this.tracers)t.active=!1,t.mesh.visible=!1;for(const t of this.particles)t.active=!1,t.mesh.visible=!1;for(const t of this.flashes)t.active=!1,t.mesh.visible=!1}activeCount(){let t=0;for(const e of this.tracers)e.active&&t++;for(const e of this.particles)e.active&&t++;for(const e of this.flashes)e.active&&t++;return t}}const Dc=1.7,v_=20;class x_{pool=[];sphereGeo=new an(1,8,6);constructor(t){for(let e=0;e<16;e++){const n=new fe({color:4152634,flatShading:!0}),i=new Tt(this.sphereGeo,n);i.scale.set(.16,.19,.16),i.castShadow=!0,i.visible=!1;const r=new Tt(new mn(.05,.05,.08,6),new fe({color:10134961}));r.position.y=1.04,i.add(r),t.add(i),this.pool.push({mesh:i,mat:n,active:!1,pos:new C,vel:new C,fuse:0,fuseMax:Dc,team:0,ownerIsPlayer:!1,ownerId:-1,spin:0,scaleBase:1})}}acquire(){for(const t of this.pool)if(!t.active)return t;return null}launch(t,e,n,i,r,o,a,l,c){t.active=!0,t.pos.copy(e),t.vel.set(n,i,r),t.fuse=c,t.fuseMax=c,t.team=o,t.ownerIsPlayer=a,t.ownerId=l,t.spin=Ut(6,12),t.mat.color.setHex(4152634),t.mesh.visible=!0,t.mesh.position.copy(e),t.mesh.scale.set(.16,.19,.16)}throwGrenade(t,e,n,i,r=-1){const o=this.acquire();return o?(this.launch(o,t,e.x*15.5,e.y*15.5+6,e.z*15.5,n,i,r,Dc),!0):!1}lob(t,e,n,i,r,o,a,l=1.7){const c=this.acquire();return c?(this.launch(c,t,e,n,i,r,o,a,l),!0):!1}update(t,e,n,i){for(const r of this.pool){if(!r.active)continue;r.fuse-=t;const o=r.pos.x,a=r.pos.y,l=r.pos.z;r.vel.y-=v_*t;const c=r.pos.x+r.vel.x*t,h=r.pos.y+r.vel.y*t,u=r.pos.z+r.vel.z*t;jn.set(c-o,h-a,u-l);const d=jn.length(),f=jn.multiplyScalar(1/(d||1)),g=e.raycast(Aa.set(o,a,l),f,d+.16);if(g&&g.t<=d+.16){r.pos.set(o+f.x*Math.max(0,g.t-.17),a+f.y*Math.max(0,g.t-.17),l+f.z*Math.max(0,g.t-.17));const m=r.vel.x*g.nx+r.vel.y*g.ny+r.vel.z*g.nz;if(m<0){const p=-1.3599999999999999*m;r.vel.x+=p*g.nx,r.vel.y+=p*g.ny,r.vel.z+=p*g.nz}r.vel.x*=.74,r.vel.z*=.74,Math.abs(m)>2.2&&i?.(r.pos)}else r.pos.set(c,h,u);const _=e.support(r.pos.x,r.pos.z,r.pos.y)+.17;if(r.pos.y<=_+.02){const m=Math.exp(-3.2*t);r.vel.x*=m,r.vel.z*=m,r.pos.y<_&&(r.pos.y=_,r.vel.y<0&&(r.vel.y=-r.vel.y*.25))}if(!Ze(r.pos.x,r.pos.z,.5)){const m=Ur(r.pos.x,r.pos.z,.8);r.pos.x=m.x,r.pos.z=m.z,r.vel.x*=-.4,r.vel.z*=-.4}if(r.mesh.position.copy(r.pos),r.mesh.rotation.x+=r.spin*t,r.mesh.rotation.z+=r.spin*.6*t,r.fuse<.75){const m=Math.sin(r.fuse*42)>0;r.mat.color.setHex(m?16765503:15091517)}r.fuse<=0&&(n(r.pos.clone(),r.team,r.ownerIsPlayer,r.ownerId),r.active=!1,r.mesh.visible=!1)}}clear(){for(const t of this.pool)t.active=!1,t.mesh.visible=!1}activeCount(){let t=0;for(const e of this.pool)e.active&&t++;return t}}class Br{ctx=null;master=null;noiseBuf=null;lastAt={};muted=!1;static MASTER_GAIN=.5;init(){if(this.ctx){this.resume();return}const t=window.AudioContext||window.webkitAudioContext;if(!t)return;const e=new t;this.ctx=e;const n=e.createGain();n.gain.value=this.muted?0:Br.MASTER_GAIN,n.connect(e.destination),this.master=n;const i=Math.floor(e.sampleRate*1.2),r=e.createBuffer(1,i,e.sampleRate),o=r.getChannelData(0);for(let a=0;a<i;a++)o[a]=Math.random()*2-1;this.noiseBuf=r}resume(){this.ctx&&this.ctx.state==="suspended"&&this.ctx.resume().catch(()=>{})}setMuted(t){this.muted=t,this.master&&this.ctx&&this.master.gain.setTargetAtTime(t?0:Br.MASTER_GAIN,this.ctx.currentTime,.02)}toggleMute(){return this.setMuted(!this.muted),this.muted}ready(t,e){if(!this.ctx||!this.master||!this.noiseBuf||this.ctx.state==="suspended")return!1;const n=performance.now(),i=this.lastAt[t];return i!==void 0&&n-i<e?!1:(this.lastAt[t]=n,!0)}panNode(t){const e=this.ctx;if(typeof e.createStereoPanner=="function"){const n=e.createStereoPanner();return n.pan.value=ee(t,-1,1),n.connect(this.master),n}return this.master}noiseBurst(t,e,n,i,r,o,a,l=0){const c=this.ctx,h=c.createBufferSource();h.buffer=this.noiseBuf,h.loop=!0,h.playbackRate.value=.8+Math.random()*.4;const u=c.createBiquadFilter();u.type=i,u.frequency.setValueAtTime(r,t),a!==void 0&&u.frequency.exponentialRampToValueAtTime(Math.max(30,a),t+e),u.Q.value=o;const d=c.createGain();d.gain.setValueAtTime(1e-4,t),d.gain.exponentialRampToValueAtTime(Math.max(3e-4,n),t+.005),d.gain.exponentialRampToValueAtTime(1e-4,t+e),h.connect(u),u.connect(d),d.connect(this.panNode(l)),h.start(t,Math.random()*.8),h.stop(t+e+.04)}tone(t,e,n,i,r,o,a=0){const l=this.ctx,c=l.createOscillator();c.type=e,c.frequency.setValueAtTime(n,t),i!==null&&c.frequency.exponentialRampToValueAtTime(Math.max(20,i),t+r);const h=l.createGain();h.gain.setValueAtTime(1e-4,t),h.gain.exponentialRampToValueAtTime(Math.max(3e-4,o),t+.006),h.gain.exponentialRampToValueAtTime(1e-4,t+r),c.connect(h),h.connect(this.panNode(a)),c.start(t),c.stop(t+r+.04)}t0(){return this.ctx.currentTime+.005}shoot(t,e=0,n=0){if(t==="ai"){if(!this.ready("ai",52))return;const r=1/(1+e*.062);if(r<.06)return;const o=this.t0();this.noiseBurst(o,.075,.32*r,"bandpass",1150,.8,480,n),this.tone(o,"square",130+Math.random()*30,52,.055,.16*r,n);return}if(!this.ready("gun",18))return;const i=this.t0();t==="rifle"?(this.noiseBurst(i,.085,.42,"bandpass",1900+Math.random()*300,.7,650),this.noiseBurst(i,.028,.26,"highpass",3400,.6),this.tone(i,"square",165+Math.random()*25,56,.07,.24)):(this.noiseBurst(i,.1,.46,"bandpass",2500+Math.random()*300,.8,800),this.noiseBurst(i,.03,.3,"highpass",4e3,.6),this.tone(i,"square",230+Math.random()*20,70,.065,.28))}reload(t){if(!this.ready("reload",100))return;const e=this.t0();this.noiseBurst(e,.035,.3,"bandpass",2300,1.2),this.tone(e,"square",330,190,.045,.12);const n=e+Math.max(.15,t-.42);this.noiseBurst(n,.045,.34,"bandpass",1700,1.3);const i=e+Math.max(.25,t-.08);this.noiseBurst(i,.04,.4,"bandpass",2900,1.4),this.tone(i,"triangle",520,760,.07,.16)}click(){if(!this.ready("click",30))return;const t=this.t0();this.noiseBurst(t,.03,.25,"bandpass",2e3,1)}explosion(t=0,e=0){if(!this.ready("boom",45))return;const n=1/(1+t*.032),i=this.t0();this.noiseBurst(i,.72,.85*n,"lowpass",950,.9,85,e),this.tone(i,"sine",125,30,.55,.72*n,e),this.noiseBurst(i,.07,.5*n,"highpass",2200,.5,void 0,e)}helmetDing(t=0,e=0,n=!1){if(!this.ready("ding",36))return;const i=1/(1+t*.085);if(i<.05)return;const r=n?1.25:1,o=this.t0();this.tone(o,"sine",1480*r,1640*r,.34,.4*i,e),this.tone(o,"sine",2790*r,2900*r,.24,.2*i,e),this.tone(o,"triangle",3940*r,4020*r,.15,.11*i,e),this.noiseBurst(o,.022,.28*i,"highpass",5200,.7,void 0,e)}hit(t){if(!this.ready("hit",24))return;const e=this.t0();t?(this.tone(e,"triangle",1850,2100,.06,.22),this.noiseBurst(e,.03,.3,"highpass",4200,.8)):(this.tone(e,"square",1050,720,.032,.11),this.noiseBurst(e,.025,.18,"bandpass",1800,1))}hurt(){if(!this.ready("hurt",70))return;const t=this.t0();this.noiseBurst(t,.14,.42,"lowpass",480,.8),this.tone(t,"sine",120,58,.18,.38)}capture(){if(!this.ready("cap",120))return;const t=this.t0();this.tone(t,"triangle",659.25,null,.24,.3),this.tone(t,"sine",1318.5,null,.2,.08),this.tone(t+.17,"triangle",880,null,.34,.32),this.tone(t+.17,"sine",1760,null,.26,.08)}captureEnemy(){if(!this.ready("cap",120))return;const t=this.t0();this.tone(t,"triangle",392,null,.22,.22),this.tone(t+.16,"triangle",293.66,null,.34,.24)}captureTick(t){if(!this.ready("ctick",260))return;const e=this.t0();this.tone(e,"sine",t?560:460,t?660:380,.05,.06)}spot(){if(!this.ready("spot",120))return;const t=this.t0();this.tone(t,"square",1180,1320,.05,.14),this.tone(t+.075,"square",1560,1880,.07,.15)}throwWhoosh(){if(!this.ready("throw",60))return;const t=this.t0();this.noiseBurst(t,.2,.26,"bandpass",750,1.4,2300)}fuseTick(t=!1){if(!this.ready("fuse",t?60:110))return;const e=this.t0();this.tone(e,"square",t?1900:1450,t?2100:1500,.035,t?.2:.13),this.noiseBurst(e,.018,t?.16:.1,"highpass",3600,.8)}bounce(){if(!this.ready("bounce",55))return;const t=this.t0();this.tone(t,"triangle",190,90,.05,.13),this.noiseBurst(t,.035,.2,"bandpass",900,.9)}deploy(){if(!this.ready("deploy",200))return;const t=this.t0();this.noiseBurst(t,.6,.2,"bandpass",1500,.8,380)}land(){if(!this.ready("land",120))return;const t=this.t0();this.noiseBurst(t,.13,.5,"lowpass",320,.8),this.tone(t,"sine",96,44,.16,.42)}ui(){if(!this.ready("ui",40))return;const t=this.t0();this.tone(t,"triangle",720,920,.07,.2)}sting(t){if(!this.ready("sting",400))return;const e=this.t0();t?[523.25,659.25,783.99,1046.5].forEach((i,r)=>{this.tone(e+r*.13,"triangle",i,null,.32,.26),this.tone(e+r*.13,"sine",i*2,null,.24,.07)}):[392,349.23,293.66,220].forEach((i,r)=>{this.tone(e+r*.19,"sawtooth",i,null,.3,.12),this.tone(e+r*.19,"triangle",i/2,null,.34,.16)})}}const ce=new _n(1,1,1),Ic=new an(1,8,6),Po=new an(1,7,5),Fs=new mn(1,1,1,8),Uc=new Wr(.125,.55,3,6),Nc=new Wr(.095,.42,3,6),M_=new an(.35,10,6,0,Math.PI*2,0,Math.PI*.56),y_=new mn(.37,.41,.07,10),Xh=new qa(.16,0),S_=new an(2.7,10,5,0,Math.PI*2,0,Math.PI*.5),b_=new an(2.35,10,4,0,Math.PI*2,0,Math.PI*.44),w_=V.gunMetal,zc=3949132,$e=3093564,Fc=V.gunWood,Oc=3817287,Bc=7653375,E_=9062970,Lo=new se,kc=new kt,Hc=new C,Vc=new Tn,Gc=new C,Wc=new He,$n=new C,Mr=new Et,Xc=new WeakMap;function T_(s){let t=Xc.get(s);if(!t){const e=s.index?s.toNonIndexed():s;t={p:e.attributes.position.array,n:e.attributes.normal.array},Xc.set(s,t)}return t}function Us(s){const t=[],e=[],n=[];for(const r of s){const{p:o,n:a}=T_(r.geo);Hc.set(r.x??0,r.y??0,r.z??0),Wc.set(r.rx??0,r.ry??0,r.rz??0),Vc.setFromEuler(Wc),Gc.set(r.sx??1,r.sy??1,r.sz??1),Lo.compose(Hc,Vc,Gc),kc.getNormalMatrix(Lo),Mr.setHex(r.color);for(let l=0;l<o.length;l+=3)$n.set(o[l],o[l+1],o[l+2]).applyMatrix4(Lo),t.push($n.x,$n.y,$n.z),$n.set(a[l],a[l+1],a[l+2]).applyMatrix3(kc).normalize(),e.push($n.x,$n.y,$n.z),n.push(Mr.r,Mr.g,Mr.b)}const i=new be;return i.setAttribute("position",new Xt(t,3)),i.setAttribute("normal",new Xt(e,3)),i.setAttribute("color",new Xt(n,3)),i.computeBoundingSphere(),i}function Ns(s){const t=new fe({vertexColors:!0,flatShading:!0});return s&&s.push(t),t}function Yh(s,t){const e=new xe,n=Us([{geo:ce,color:zc,sx:.12,sy:.16,sz:.68,z:.06},{geo:Fs,color:$e,sx:.036,sy:.56,sz:.036,y:.02,z:.66,rx:Math.PI/2},{geo:ce,color:Fc,sx:.1,sy:.12,sz:.36,y:-.005,z:.44},{geo:ce,color:Fc,sx:.11,sy:.17,sz:.36,y:-.03,z:-.44},{geo:ce,color:$e,sx:.085,sy:.3,sz:.15,y:-.2,z:.08,rx:.28},{geo:ce,color:$e,sx:.085,sy:.22,sz:.11,y:-.17,z:-.14,rx:-.32},{geo:ce,color:$e,sx:.018,sy:.07,sz:.035,y:.095,z:.88},{geo:ce,color:$e,sx:.016,sy:.052,sz:.04,x:-.032,y:.104,z:-.045},{geo:ce,color:$e,sx:.016,sy:.052,sz:.04,x:.032,y:.104,z:-.045}]),i=new Tt(n,Ns(s));i.castShadow=!0,e.add(i);const r=new Tt(Us([{geo:Fs,color:zc,sx:.055,sy:.2,sz:.055,y:.17,z:.06,rx:Math.PI/2}]),Ns(s));r.castShadow=!0,e.add(r);const o=new Tt(Us([{geo:ce,color:$e,sx:.055,sy:.08,sz:.2,y:.12,z:.05}]),Ns(s));o.castShadow=!0,e.add(o);const a=new Se;a.position.set(0,.02,.96),e.add(a);const l=new Ce({color:16769658,transparent:!0,opacity:.95,depthWrite:!1});t.push(l);const c=new Tt(Xh,l);return c.position.copy(a.position),c.visible=!1,e.add(c),{group:e,muzzle:a,flash:c,scope:r,sightBlock:o}}function qh(s,t){const e=new xe,n=Us([{geo:ce,color:w_,sx:.1,sy:.15,sz:.42,y:.02,z:.12},{geo:ce,color:$e,sx:.09,sy:.26,sz:.13,y:-.16,z:-.02,rx:-.25},{geo:Fs,color:$e,sx:.04,sy:.14,sz:.04,y:.03,z:.38,rx:Math.PI/2},{geo:ce,color:$e,sx:.016,sy:.03,sz:.03,y:.1,z:.28},{geo:ce,color:$e,sx:.014,sy:.024,sz:.03,x:-.03,y:.103,z:-.06},{geo:ce,color:$e,sx:.014,sy:.024,sz:.03,x:.03,y:.103,z:-.06}]),i=new Tt(n,Ns(s));i.castShadow=!0,e.add(i);const r=new Se;r.position.set(0,.03,.48),e.add(r);const o=new Ce({color:16769658,transparent:!0,opacity:.95,depthWrite:!1});t.push(o);const a=new Tt(Xh,o);return a.position.copy(r.position),a.scale.setScalar(.7),a.visible=!1,e.add(a),{group:e,muzzle:r,flash:a}}function A_(s,t="rifle",e=Math.random()*10){const n=[],i=[],r=[],o=yg[s],a=Sg[s],l=bg[s],c=wg[s],h=V.skin,u=V.dark,d=new fe({color:V.white,emissive:4605510,flatShading:!0});n.push(d);const f=new Ce({color:V.black});i.push(f);const g=new xe,_=new xe;g.add(_);const m=(rt,vt,zt,$,tt,gt,st,Pt,Ft)=>{const Bt=new Tt(rt,vt);return Bt.scale.set(zt,$,tt),Bt.position.set(gt,st,Pt),Bt.castShadow=!0,Ft.add(Bt),Bt},p=(rt,vt,zt=!0)=>{const $=new Tt(Us(rt),Ns(n));return $.castShadow=zt,vt.add($),$},v=new xe;v.position.set(-.17,.86,0),_.add(v),p([{geo:Uc,color:a,y:-.4},{geo:ce,color:Oc,sx:.26,sy:.17,sz:.42,y:-.78,z:.07}],v);const y=new xe;y.position.set(.17,.86,0),_.add(y),p([{geo:Uc,color:a,y:-.4},{geo:ce,color:Oc,sx:.26,sy:.17,sz:.42,y:-.78,z:.07}],y);const x=new xe;x.position.set(0,.86,0),_.add(x),p([{geo:ce,color:o,sx:.64,sy:.64,sz:.44,y:.3},{geo:ce,color:u,sx:.67,sy:.1,sz:.47,y:0},{geo:ce,color:c,sx:.15,sy:.13,sz:.34,x:-.4,y:.55},{geo:ce,color:c,sx:.15,sy:.13,sz:.34,x:.4,y:.55},{geo:ce,color:a,sx:.4,sy:.42,sz:.2,y:.34,z:-.31},{geo:ce,color:a,sx:.34,sy:.16,sz:.05,y:.36,z:.23}],x);const D=new xe;D.position.set(0,.62,0),x.add(D),p([{geo:Ic,color:h,sx:.29,sy:.29,sz:.29,y:.14},{geo:ce,color:E_,sx:.1,sy:.035,sz:.04,y:.05,z:.275}],D,!1);const E=[],T=[];for(const rt of[-1,1]){const vt=m(Ic,d,.105,.105,.105,rt*.105,.16,.235,D);vt.castShadow=!1,E.push(vt);const zt=m(Po,f,.05,.05,.05,rt*.105,.16,.322,D);zt.castShadow=!1,T.push(zt)}const P=new xe;P.position.set(0,.29,0),D.add(P),p([{geo:M_,color:l},{geo:y_,color:l,y:-.07,sz:1.04},{geo:ce,color:$e,sx:.46,sy:.1,sz:.1,y:.03,z:.31},{geo:ce,color:Bc,sx:.15,sy:.1,sz:.06,x:-.11,y:.03,z:.355},{geo:ce,color:Bc,sx:.15,sy:.1,sz:.06,x:.11,y:.03,z:.355}],P);const S=new xe;S.position.set(-.43,.54,0),x.add(S),p([{geo:Nc,color:o,y:-.3},{geo:Po,color:h,sx:.1,sy:.1,sz:.1,y:-.64}],S);const M=new xe;M.position.set(.43,.54,0),x.add(M),p([{geo:Nc,color:o,y:-.3},{geo:Po,color:h,sx:.1,sy:.1,sz:.1,y:-.64}],M);const L=new xe;L.position.set(0,-.64,.08),L.rotation.x=1.25,M.add(L);const H=Yh(n,r),R=qh(n,r);H.group.position.set(0,-.04,.08),R.group.position.set(0,-.04,.12),L.add(H.group),L.add(R.group);const U=new xe,I=new fe({color:s===0?3111935:16734794,flatShading:!0,side:Ie}),z=new fe({color:16185337,flatShading:!0,side:Ie}),k=new Tt(S_,I);k.scale.y=.66,k.position.y=5.3,k.castShadow=!0,U.add(k);const G=new Tt(b_,z);G.scale.y=.6,G.position.y=5.12,U.add(G);const Q=new Ce({color:3817287});for(const rt of[-1,1]){const vt=new Tt(Fs,Q);vt.scale.set(.022,4.1,.022),vt.position.set(rt*1.05,3.25,0),vt.rotation.z=rt*.52,U.add(vt);const zt=new Tt(Fs,Q);zt.scale.set(.022,4.1,.022),zt.position.set(0,3.25,rt*1.05),zt.rotation.x=-rt*.52,U.add(zt)}U.visible=!1,g.add(U);const et={team:s,kind:t,root:g,wobble:_,torso:x,head:D,helmet:P,armL:S,armR:M,legL:v,legR:y,weaponRoot:L,weaponRifle:H.group,weaponPistol:R.group,muzzle:H.muzzle,flash:H.flash,muzzles:{rifle:H.muzzle,pistol:R.muzzle},flashes:{rifle:H.flash,pistol:R.flash},eyes:E,pupils:T,mats:n,basicMats:i,flashMats:r,chute:U,seed:e};return Zi(et,t),tl(et),et}function C_(){const s=[],t=[],e=new xe,n=Yh(s,t),i=qh(s,t);return e.add(n.group),e.add(i.group),{group:e,rifle:n.group,pistol:i.group,adsHidden:[n.scope,n.sightBlock],muzzles:{rifle:n.muzzle,pistol:i.muzzle},flashes:{rifle:n.flash,pistol:i.flash},mats:s,flashMats:t}}function Zi(s,t){s.kind=t,s.weaponRifle.visible=t==="rifle",s.weaponPistol.visible=t==="pistol",s.muzzle=s.muzzles[t],s.flash=s.flashes[t];const e=t==="rifle"?"pistol":"rifle";s.flashes[e].visible=!1}function Qa(s,t){const e=ee(t,0,1),n=e<.999;for(const i of s.mats)i.transparent!==n&&(i.transparent=n,i.needsUpdate=!0),i.opacity=e;for(const i of s.basicMats)i.transparent!==n&&(i.transparent=n,i.needsUpdate=!0),i.opacity=e}function tl(s){s.root.quaternion.identity(),s.root.rotation.set(0,0,0),s.wobble.rotation.set(0,0,0),s.wobble.position.set(0,0,0),s.torso.rotation.set(0,0,0),s.head.rotation.set(0,0,0),s.helmet.rotation.set(0,0,0),s.helmet.position.set(0,.29,0),s.armL.rotation.set(-1.05,0,.45),s.armR.rotation.set(-1.25,0,-.2),s.legL.rotation.set(0,0,0),s.legR.rotation.set(0,0,0);for(const t of s.eyes)t.scale.setScalar(.105);for(const t of s.pupils)t.scale.setScalar(.05),t.position.z=.322;s.chute.visible=!1,s.flash.visible=!1,Qa(s,1)}function R_(s,t){const e=Math.sin(t.phase),n=Math.cos(t.phase),i=ee(t.moveAmt,0,1.35),r=s.seed;s.wobble.rotation.z=e*(.1+.22*i)+Math.sin(t.time*1.6+r)*.025,s.wobble.rotation.x=.05+.15*Math.min(1,i)-t.recoil*.22,s.wobble.position.y=Math.abs(n)*.085*i+(i<.08?Math.sin(t.time*2.1+r)*.015:0),s.legL.rotation.x=e*.92*i,s.legR.rotation.x=-e*.92*i,s.armL.rotation.x=-1.02+e*.22*i,s.armL.rotation.z=.46,s.armR.rotation.x=-1.25-t.recoil*.32+Math.sin(t.time*1.8+r)*.02,s.armR.rotation.z=-.2,s.weaponRoot.rotation.x=1.25+t.recoil*.12+t.aimPitch*.5,s.head.rotation.x=-t.recoil*.12+ee(t.aimPitch*.35,-.4,.4),s.head.rotation.z=-e*.14*i+Math.sin(t.time*1.3+r)*.035,s.head.rotation.y=Math.sin(t.time*.9+r*2)*.08*(1-Math.min(1,i)),s.helmet.rotation.z=Math.sin(t.phase*1.05+.7+r)*(.1+.16*i)+Math.sin(t.time*3.1+r)*.025,s.helmet.rotation.x=-t.recoil*.22+Math.sin(t.phase*2+r)*.05*i,s.helmet.position.y=.29+Math.abs(Math.sin(t.phase*1+.4))*.024*i;const o=1+t.startle*.55;for(const a of s.eyes)a.scale.setScalar(.105*o);for(const a of s.pupils)a.scale.setScalar(.05*(1+t.startle*.4)),a.position.z=.322+t.startle*.035}const Ca=new He,Yc=new Tn;function P_(s,t,e,n,i,r,o){t.root.visible=!0,t.chute.visible=!1,t.root.position.copy(e),t.root.quaternion.setFromEuler(Ca.set(0,n,0)),t.wobble.rotation.set(0,0,0),t.wobble.position.set(0,0,0),t.root.updateMatrixWorld(!0),s.attach(t.helmet);const a=new C(i.x*.55+Ut(-2.2,2.2),Math.abs(i.y)*.35+Ut(4.6,6.6),i.z*.55+Ut(-2.2,2.2));a.x+=Math.sin(n)*1.6,a.z+=Math.cos(n)*1.6;const l=new C(Ut(-9,9),Ut(-7,7),Ut(-9,9));for(const c of t.eyes)c.scale.setScalar(.105*1.55);for(const c of t.pupils)c.scale.setScalar(.05*1.5),c.position.z=.355;return t.flash.visible=!1,Qa(t,1),{rig:t,pos:e.clone(),vel:i.clone(),angVel:r.clone(),yaw:n,helmetDetached:!0,helmetVel:a,helmetAngVel:l,helmetBounces:0,helmetRest:!1,bounces:0,phase:"fly",timer:0,settleFrom:new Tn,settleTo:new Tn,flailTime:0,lieYaw:n+Ut(-.5,.5),ownerId:o}}function L_(s,t,e,n){s.timer+=t;const i=s.rig;if(s.phase==="fly"){s.vel.y-=22*t,s.pos.addScaledVector(s.vel,t),Yc.setFromEuler(Ca.set(s.angVel.x*t,s.angVel.y*t,s.angVel.z*t)),i.root.quaternion.multiply(Yc),i.root.position.copy(s.pos);const o=e.support(s.pos.x,s.pos.z,s.pos.y)+.36;s.pos.y<=o&&s.vel.y<0&&(s.pos.y=o,s.bounces<2&&Math.abs(s.vel.y)>3.4?(s.vel.y=-s.vel.y*.42,s.vel.x*=.58,s.vel.z*=.58,s.angVel.multiplyScalar(.55),s.bounces++):(s.vel.set(0,0,0),s.angVel.set(0,0,0),s.phase="settle",s.timer=0,s.settleFrom.copy(i.root.quaternion),s.settleTo.setFromEuler(Ca.set(-Math.PI/2+.08,s.lieYaw,0,"YXZ")))),s.flailTime+=t;const a=Math.sin(s.flailTime*24),l=Math.cos(s.flailTime*19);i.armL.rotation.x=-1+a*1.25,i.armL.rotation.z=.5+l*1.1,i.armR.rotation.x=-1.2-l*1.35,i.armR.rotation.z=-.3+a*1.15,i.legL.rotation.x=l*1.3,i.legR.rotation.x=-l*1.3,i.wobble.rotation.z=a*.28,i.wobble.rotation.x=0,i.head.rotation.z=l*.45,i.head.rotation.x=a*.25}else if(s.phase==="settle"){const r=Math.min(1,s.timer/.34),o=r*r*(3-2*r);i.root.quaternion.slerpQuaternions(s.settleFrom,s.settleTo,o);const a=e.support(s.pos.x,s.pos.z,s.pos.y)+.34;s.pos.y+=(a-s.pos.y)*Math.min(1,t*9),i.root.position.copy(s.pos);const l=Math.min(1,t*6);i.armL.rotation.x+=(-.4-i.armL.rotation.x)*l,i.armL.rotation.z+=(.9-i.armL.rotation.z)*l,i.armR.rotation.x+=(-.5-i.armR.rotation.x)*l,i.armR.rotation.z+=(-.85-i.armR.rotation.z)*l,i.legL.rotation.x+=(.15-i.legL.rotation.x)*l,i.legR.rotation.x+=(-.12-i.legR.rotation.x)*l,i.wobble.rotation.z+=(0-i.wobble.rotation.z)*l,i.head.rotation.z+=(0-i.head.rotation.z)*l,i.head.rotation.x+=(0-i.head.rotation.x)*l,s.timer>6.2&&(s.phase="fade",s.timer=0)}else if(s.phase==="fade"){const r=1-Math.min(1,s.timer/1.4);Qa(i,r),s.timer>=1.4&&(s.phase="done")}if(s.helmetDetached&&!s.helmetRest){s.helmetVel.y-=21*t;const r=i.helmet;r.position.addScaledVector(s.helmetVel,t),r.rotation.x+=s.helmetAngVel.x*t,r.rotation.y+=s.helmetAngVel.y*t,r.rotation.z+=s.helmetAngVel.z*t;const o=e.support(r.position.x,r.position.z,r.position.y)+.16;r.position.y<=o&&s.helmetVel.y<0&&(r.position.y=o,Math.abs(s.helmetVel.y)>2.4&&s.helmetBounces<4?(s.helmetVel.y=-s.helmetVel.y*.48,s.helmetVel.x*=.6,s.helmetVel.z*=.6,s.helmetAngVel.multiplyScalar(.62),s.helmetBounces++,n(r.position,s.helmetBounces===1)):(s.helmetVel.set(0,0,0),s.helmetAngVel.set(0,0,0),s.helmetRest=!0,r.rotation.set(Ut(-.2,.2),r.rotation.y,Ut(-.25,.25)+(Math.random()<.5?0:Math.PI))))}return s.phase==="done"}function Do(s){const t=s.rig;s.helmetDetached&&(t.head.add(t.helmet),s.helmetDetached=!1),tl(t),t.root.visible=!1}function $h(s,t,e,n,i,r,o,a,l,c){const h=l.ground(s.x,s.z),u=Cr-h,d=u>.03,f=u>.55?.5:u>.03?.8:1;let g=e,_=n;const m=Math.hypot(g,_);m>1e-5&&(g/=m,_/=m);let p=0,v=1;c&&m>1e-5&&(p=(l.ground(s.x+g*.6,s.z+_*.6)-h)/.6,p>.42&&(v=ee(1-(p-.42)*1.15,.42,1))),c&&m>1e-5&&p<-.55&&(v=Math.min(v,ee(1+(p+.55)*.7,.6,1)));const y=i*f*v,x=c?54:13,D=g*y-t.x,E=_*y-t.z,T=Math.hypot(D,E);if(m>1e-5&&T>1e-5){const M=Math.min(T,x*o);t.x+=D/T*M,t.z+=E/T*M}else if(c){const M=Math.exp(-10*o);t.x*=M,t.z*=M}r&&c&&(t.y=Ig),t.y-=Ug*o,s.x+=t.x*o,s.z+=t.z*o,l.resolveCircle(s,t,a),s.y+=t.y*o;const P=l.support(s.x,s.z,Math.max(s.y,h));let S=!1;return s.y<=P?(s.y=P,t.y<0&&(t.y=0),S=!0):c&&t.y<=0&&s.y-P<.55&&(s.y=P,t.y=0,S=!0),t.y>.5&&(S=!1),{grounded:S,inWater:d,depth:Math.max(0,u),slope:p}}const Ke=new C,vn=new C,qi=new C,$i=new C,qc=new C,kr=new C,D_=1.55,I_=1.05,el=1.15,nl=.78;function U_(){return{coverLow:!1,targetPoint:1,path:[],pathIdx:0,repathTimer:0,retargetTimer:0,mode:"advance",enemyId:-1,visible:!1,senseTimer:0,reaction:0,burstLeft:0,burstCooldown:.4,fireTimer:0,strafeDir:1,strafeTimer:1,wanderX:0,wanderZ:0,wandering:!1,wanderWait:0,stuckTimer:0,stuckX:0,stuckZ:0,avoidSign:1,wantJump:!1,defendOnly:!1,bubbleCooldown:0,alertT:0,entryNode:0,coverIdx:-1,coverSearchT:0,coverHold:0,peekT:0,peekSide:1,peekX:0,peekZ:0,coverLostT:0,coverApproachT:0,grenades:2,grenadeCooldown:0,nadeThrowT:0,nadeDodgeT:0,nadeDodgeX:0,nadeDodgeZ:0,hurtBy:-1,hurtByT:0}}function N_(s,t,e){const n=t.coverClaims[e];if(n<0||n===s.id)return!0;const i=t.units[n];return!i||!i.alive||!i.ai||i.ai.mode!=="cover"||i.ai.coverIdx!==e}function Ki(s,t){const e=s.ai;if(!e)return;const n=e.coverIdx;n>=0&&n<t.coverClaims.length&&t.coverClaims[n]===s.id&&(t.coverClaims[n]=-1)}function z_(s,t,e,n){const i=t.pos.y+(t.crouched?nl:el);for(let r=.75;r<=2.15;r+=.45){const o=s.x-s.nz*n*r,a=s.z+s.nx*n*r;if(Ze(o,a,1)&&!(Math.abs(e.ground(o,a)-s.y)>.85)&&!e.isBlocked(o,a,.4,s.y)&&(Ke.set(o,s.y+1.55,a),vn.set(t.pos.x,i,t.pos.z),!e.blockedLOS(Ke,vn)))return{x:o,z:a}}return null}function $c(s,t,e=.2,n=2.6){const i=s.ai;i&&(i.alertT=Math.max(i.alertT,n),i.enemyId!==t&&(i.enemyId=t,i.reaction=Math.min(i.reaction,e),i.burstCooldown=Math.min(i.burstCooldown,.12)),i.senseTimer=Math.min(i.senseTimer,.05))}function F_(s,t,e,n){const i=e.world.coverPoints,r=e.world;let o=-1,a=1/0;const l=t.pos.x,c=t.pos.z,h=t.pos.y+(t.crouched?nl:el);for(let u=0;u<i.length;u++){const d=i[u],f=d.x-s.pos.x,g=d.z-s.pos.z,_=Math.hypot(f,g);if(_>n||_<.8||!N_(s,e,u))continue;const m=l-d.x,p=c-d.z,v=Math.hypot(m,p)||1;if(v<4.5)continue;const y=(d.nx*m+d.nz*p)/v;if(y>-.3||(Ke.set(d.x,d.y+(d.stance===1?1.5:.95),d.z),vn.set(l,h,c),!r.blockedLOS(Ke,vn)))continue;const x=_-y*2.2+(d.stance===0?.6:0)+Math.random()*3.5;x<a&&(a=x,o=u)}return o}function Os(s,t){const e=s.ai;e&&(s.bubbleText=t,s.bubbleT=1.5,e.bubbleCooldown=Ut(4.5,8.5))}function O_(s,t){for(let e=0;e<At.length;e++)if(t.pointOwner[e]!==s)return!1;return!0}function Ra(s,t,e){const n=s.ai,i=s.team,r=O_(i,t);let o=-1,a=1/0;for(let c=0;c<At.length;c++){const h=At[c],u=t.pointOwner[c]===i;if(r){if(!u)continue}else if(u)continue;let d=0;for(const _ of t.units)_!==s&&_.alive&&_.ai&&_.ai.targetPoint===c&&_.team===i&&d++;const g=Math.hypot(h.x-s.pos.x,h.z-s.pos.z)+d*17+(e?Math.random()*10:Math.random()*22);g<a&&(a=g,o=c)}o<0&&(o=Math.floor(Math.random()*At.length)),n.defendOnly=r,n.targetPoint=o,n.mode="advance",n.wandering=!1,n.wanderWait=0,n.coverIdx=-1,n.peekT=0;const l=Wh[o]??[o];n.entryNode=l[Math.floor(Math.random()*l.length)],n.path=t.getPathToPoint(s.pos.x,s.pos.z,o,n.entryNode),n.pathIdx=n.path.length>1&&Math.hypot(n.path[0].x-s.pos.x,n.path[0].z-s.pos.z)<3.2?1:0,n.repathTimer=Ut(4.5,7),n.retargetTimer=Ut(4,7)}function Zc(s,t){const e=s.ai;e.enemyId=-1,e.visible=!1,e.mode="advance",e.senseTimer=Math.random()*.3,e.reaction=0,e.burstLeft=0,e.burstCooldown=Ut(.1,.5),e.fireTimer=0,e.strafeDir=Math.random()<.5?-1:1,e.strafeTimer=Ut(.8,2),e.wandering=!1,e.wanderWait=0,e.wanderX=s.pos.x,e.wanderZ=s.pos.z,e.stuckTimer=0,e.stuckX=s.pos.x,e.stuckZ=s.pos.z,e.wantJump=!1,e.avoidSign=Math.random()<.5?-1:1,e.bubbleCooldown=Ut(1.5,6),e.alertT=0,e.coverIdx=-1,e.coverSearchT=Ut(.3,1),e.coverHold=0,e.peekT=0,e.peekSide=Math.random()<.5?-1:1,e.peekX=0,e.peekZ=0,e.coverLostT=0,e.coverLow=!1,e.coverApproachT=0,e.grenades=2,e.grenadeCooldown=Ut(9,18),e.nadeThrowT=0,e.nadeDodgeT=0,e.hurtBy=-1,e.hurtByT=0,s.crouched=!1,Ra(s,t,!0)}function B_(s,t,e){Ke.set(s.pos.x,s.pos.y+(s.crouched?I_:D_),s.pos.z);let n=-1,i=Fh;for(const r of t.units){if(!r.alive||r.team===s.team)continue;const o=r.pos.x-s.pos.x,a=r.pos.z-s.pos.z,l=Math.hypot(o,a);l>i||Math.abs(r.pos.y-s.pos.y)>Oh||(vn.set(r.pos.x,r.pos.y+(r.crouched?nl:el),r.pos.z),!t.world.blockedLOS(Ke,vn)&&(n=r.id,i=l))}n!==e.enemyId&&(n>=0&&(e.reaction=Ut(.28,.58),e.burstLeft=0,e.burstCooldown=Ut(.05,.35),Math.random()<.32&&Os(s,"!")),e.enemyId=n),e.visible=n>=0}function k_(s,t,e,n,i){const r=n.world,o=Math.atan2(s,t),a=[0,i*.55,i*1.15,i*1.85,i*2.6,-i*.7,Math.PI];for(const l of a){const c=o+l,h=Math.sin(c),u=Math.cos(c),d=e.pos.x+h*1.15,f=e.pos.z+u*1.15;if(Ze(d,f,1.2)&&!r.isBlocked(d,f,.48,e.pos.y)&&!(r.ground(d,f)>e.pos.y+1.25))return{x:h,z:u}}return{x:s,z:t}}function H_(s,t,e,n){Ke.set(s.pos.x,s.pos.y+(s.crouched?1.12:1.58),s.pos.z),vn.set(t.pos.x,t.pos.y+(t.crouched?.8:1.18),t.pos.z),qi.subVectors(vn,Ke);const i=qi.length();if(i<.2)return;qi.multiplyScalar(1/i);const r=Math.max(.02,.038+(n?.012:0)+(i>26?.01:0)+(i>40?.016:0)-(s.crouched?.008:0));$i.set(0,1,0).cross(qi),$i.lengthSq()<1e-6&&$i.set(1,0,0),$i.normalize(),qc.copy(qi).cross($i).normalize();const o=Math.random()*Math.PI*2,a=(Math.random()+Math.random())*.5*r;kr.copy(qi).addScaledVector($i,Math.cos(o)*a).addScaledVector(qc,Math.sin(o)*a).normalize(),e.aiShoot(s,Ke,kr),s.recoil=1,s.flashTimer=.055,s.lastShotTime=e.time}function V_(s,t,e,n){if(!t.throwGrenade||e.grenades<=0||e.grenadeCooldown>0||e.nadeThrowT>0)return;let i=null;const r=n&&n.alive&&e.visible?n:null,o=e.hurtBy>=0&&e.hurtByT>0?t.units[e.hurtBy]:null,a=u=>Math.hypot(u.pos.x-s.pos.x,u.pos.z-s.pos.z);if(r){const u=a(r),d=r.spotT>0,f=o===r;u>=9&&u<=27&&(r.crouched||d||f||s.health<42)&&Math.random()<.5&&(i={x:r.pos.x,z:r.pos.z})}if(!i&&o&&o.alive&&o.team!==s.team){const u=a(o);u>=9&&u<=28&&(i={x:o.pos.x,z:o.pos.z})}if(!i)for(const u of t.units){if(!u.alive||u.team===s.team||u.spotT<=0)continue;const d=a(u);if(d>=10&&d<=28){i={x:u.pos.x,z:u.pos.z};break}}if(!i&&e.mode==="capture"){const u=At[e.targetPoint];for(const d of t.units){if(!d.alive||d.team===s.team)continue;const f=a(d),g=Math.hypot(d.pos.x-u.x,d.pos.z-u.z);if(f>=8&&f<=24&&g<Sn+1){i={x:d.pos.x,z:d.pos.z};break}}}if(!i)for(const u of t.units){if(!u.alive||u.team===s.team)continue;const d=a(u);if(d<8||d>26)continue;let f=0,g=0,_=0;for(const m of t.units)!m.alive||m.team===s.team||Math.hypot(m.pos.x-u.pos.x,m.pos.z-u.pos.z)<5&&(f++,g+=m.pos.x,_+=m.pos.z);if(f>=2){i={x:g/f,z:_/f};break}}if(!i)return;const l=i.x+Ut(-2,2),c=i.z+Ut(-2,2);if(Math.hypot(l-s.pos.x,c-s.pos.z)<7.5)return;for(const u of t.units)if(!(!u.alive||u.team!==s.team)&&Math.hypot(u.pos.x-l,u.pos.z-c)<6.5)return;Ke.set(s.pos.x,s.pos.y+1.6,s.pos.z),vn.set(l,t.world.ground(l,c)+.45,c);const h=Ke.distanceTo(vn);if(h>1){kr.subVectors(vn,Ke).multiplyScalar(1/h);const u=t.world.raycast(Ke,kr,h);if(u&&u.cover==="high"&&u.t<h-1.2)return}t.throwGrenade(s,l,c)&&Math.random()<.7&&Os(s,Math.random()<.5?"手雷!":Math.random()<.5?"吃我一雷!":"敬礼!")}function G_(s,t,e){if(!t.activeGrenades||e.nadeDodgeT>0)return;const n=t.activeGrenades();for(const i of n){if(i.team===s.team||i.fuse<=.4)continue;const r=s.pos.x-i.x,o=s.pos.z-i.z,a=Math.hypot(r,o);if(a>4.6)continue;const l=a>.05?Math.atan2(r,o):Math.random()*Math.PI*2;let c=Math.sin(l),h=Math.cos(l),u=-1/0;for(const d of[0,.55,-.55,1.1,-1.1,1.7,-1.7,Math.PI]){const f=l+d,g=Math.sin(f),_=Math.cos(f),m=s.pos.x+g*5,p=s.pos.z+_*5;if(!Ze(m,p,1.5)||t.world.isBlocked(m,p,.45,s.pos.y))continue;const v=Math.hypot(m-i.x,p-i.z);v>u&&(u=v,c=g,h=_)}e.nadeDodgeX=c,e.nadeDodgeZ=h,e.nadeDodgeT=1.5,Ki(s,t),e.mode="advance",e.coverIdx=-1,e.peekT=0,e.coverLow=!1,e.coverApproachT=0,e.coverSearchT=1.6,s.crouched=!1,Math.random()<.6&&Os(s,Math.random()<.5?"手雷!":"快跑!");break}}function W_(s,t,e){const n=s.ai;if(!n||!s.alive)return;const i=t.world,r=s.team;n.retargetTimer-=e,n.senseTimer-=e,n.reaction-=e,n.repathTimer-=e,n.strafeTimer-=e,n.alertT-=e,n.coverSearchT-=e,n.grenadeCooldown-=e,n.nadeThrowT-=e,n.hurtByT>0&&(n.hurtByT-=e,n.hurtByT<=0&&(n.hurtBy=-1)),n.senseTimer<=0&&(n.senseTimer=.22+Math.random()*.16,B_(s,t,n));const o=n.enemyId>=0?t.units[n.enemyId]:null;(!o||!o.alive)&&(n.enemyId=-1,n.visible=!1),G_(s,t,n),V_(s,t,n,o);const a=t.pointOwner[n.targetPoint];n.retargetTimer<=0?(n.retargetTimer=Ut(3.5,6.5),n.mode!=="cover"&&Ra(s,t,!1)):a===r&&!n.defendOnly&&(n.mode==="capture"||n.mode==="advance")&&Ra(s,t,!1),s.crouched=!1;const l=!!(o&&o.alive&&n.visible);if(n.mode==="cover"){const I=n.coverIdx>=0?i.coverPoints[n.coverIdx]:null;if(!I||!o||!o.alive)Ki(s,t),n.mode="advance",n.coverIdx=-1,n.peekT=0,n.coverLow=!1,n.coverApproachT=0;else{const z=Math.hypot(o.pos.x-I.x,o.pos.z-I.z)||1,k=(I.nx*(o.pos.x-I.x)+I.nz*(o.pos.z-I.z))/z;(z<6||k>-.15)&&(Ki(s,t),n.mode="advance",n.coverIdx=-1,n.peekT=0,n.coverLow=!1,n.coverApproachT=0)}}if(n.mode!=="cover"&&l&&n.coverSearchT<=0){const I=s.health<38,z=n.mode==="capture"?6.5:I?18:11,k=F_(s,o,t,z);k>=0?(n.mode="cover",n.coverIdx=k,t.coverClaims[k]=s.id,n.coverApproachT=0,n.peekT=0,n.peekSide=Math.random()<.5?-1:1,n.coverHold=Ut(.3,.8),n.coverLostT=0,n.wandering=!1,n.coverLow=i.coverPoints[k].stance===0,n.coverLow&&(t.stats.crouchHides=(t.stats.crouchHides??0)+1),t.stats.coverEntries++,n.coverSearchT=Ut(1.8,2.8)):n.coverSearchT=Ut(.6,1.1)}const c=At[n.targetPoint],h=c.x-s.pos.x,u=c.z-s.pos.z,d=Math.hypot(h,u),f=Math.abs(s.pos.y-c.y)<2.4;let g=0,_=0,m=!1,p=fn;if(n.mode==="advance")if(d<Sn-2.4&&f)n.mode="capture",n.wandering=!1,n.wanderWait=Ut(.1,.9);else{if(n.repathTimer<=0){const z=Wh[n.targetPoint]??[n.targetPoint];n.entryNode=z[Math.floor(Math.random()*z.length)],n.path=t.getPathToPoint(s.pos.x,s.pos.z,n.targetPoint,n.entryNode),n.pathIdx=0,n.repathTimer=Ut(5,8)}for(;n.pathIdx<n.path.length-1&&Math.hypot(n.path[n.pathIdx].x-s.pos.x,n.path[n.pathIdx].z-s.pos.z)<2.4;)n.pathIdx++;const I=n.path[Math.min(n.pathIdx,n.path.length-1)];I&&(g=I.x,_=I.z,m=Math.hypot(g-s.pos.x,_-s.pos.z)>1.1,p=d>13?_r:fn)}if(n.mode==="capture"){if(!f||d>Sn+1.6)n.mode="advance",n.repathTimer=0;else if(n.wandering)g=n.wanderX,_=n.wanderZ,Math.hypot(g-s.pos.x,_-s.pos.z)<.9?(n.wandering=!1,n.wanderWait=Ut(.4,1.7)):(m=!0,p=fn*.85);else if(n.wanderWait-=e,n.wanderWait<=0){for(let I=0;I<7;I++){const z=Math.random()*Math.PI*2,k=Math.sqrt(Math.random())*6,G=c.x+Math.cos(z)*k,Q=c.z+Math.sin(z)*k;if(Math.abs(i.ground(G,Q)-c.y)<.9&&!i.isBlocked(G,Q,.6,c.y)){n.wanderX=G,n.wanderZ=Q,n.wandering=!0;break}}n.wandering||(n.wanderWait=.5)}}let v=0,y=0,x=!1;if(n.mode==="cover"&&o&&o.alive){const I=i.coverPoints[n.coverIdx],z=I.stance===0,k=I.x-s.pos.x,G=I.z-s.pos.z,Q=Math.hypot(k,G);if(n.peekT>0){if(n.peekT-=e,x=!0,z)s.crouched=!1,m=!1;else{const et=n.peekX-s.pos.x,rt=n.peekZ-s.pos.z,vt=Math.hypot(et,rt);vt>.22?(v=et/vt,y=rt/vt,m=!0,p=fn*1.02):m=!1}n.peekT<=0&&(n.coverHold=s.health<55?Ut(1.2,2.3):Ut(.55,1.25))}else if(Q>.55)s.crouched=!1,n.coverApproachT+=e,n.coverApproachT>2.2?(Ki(s,t),n.mode="advance",n.coverIdx=-1,n.peekT=0,n.coverLow=!1,n.coverApproachT=0,n.coverSearchT=Ut(.6,1.2),t.stats.coverFails=(t.stats.coverFails??0)+1):(v=k/Q,y=G/Q,m=!0,p=Q>2.5?_r:fn);else if(m=!1,n.coverApproachT=0,s.crouched=z,n.coverHold-=e,n.coverHold<=0)if(z)s.crouched=!1,n.peekX=I.x,n.peekZ=I.z,n.peekT=Ut(.85,1.45),n.coverLostT=0,t.stats.peeks++;else{let et=null;for(const rt of[n.peekSide,-n.peekSide])if(et=z_(I,o,i,rt),et){n.peekSide=rt;break}et?(n.peekX=et.x,n.peekZ=et.z,n.peekT=Ut(.85,1.45),n.coverLostT=0,t.stats.peeks++):(Ki(s,t),n.mode="advance",n.coverIdx=-1,n.coverLow=!1,n.coverApproachT=0,n.coverSearchT=Ut(1.4,2.2),t.stats.coverFails=(t.stats.coverFails??0)+1)}n.mode==="cover"&&!l&&!x&&n.peekT<=0?(n.coverLostT+=e,n.coverLostT>2.2&&n.alertT<=0&&(Ki(s,t),n.mode="advance",n.coverIdx=-1,n.coverLow=!1,n.coverApproachT=0)):l&&(n.coverLostT=0)}if(n.mode!=="cover"&&(s.crouched=!1),m&&n.mode!=="cover"){const I=g-s.pos.x,z=_-s.pos.z,k=Math.hypot(I,z)||1;v=I/k,y=z/k}let D=!1;if(n.mode!=="cover"&&o&&o.alive&&n.visible){const I=o.pos.x-s.pos.x,z=o.pos.z-s.pos.z,k=Math.hypot(I,z)||1,G=I/k,Q=z/k;if(k<33){D=!0,n.strafeTimer<=0&&(n.strafeTimer=Ut(.8,1.8),n.strafeDir=Math.random()<.5?-1:1);const et=-Q*n.strafeDir,rt=G*n.strafeDir,vt=k>24?.55:k>13?.1:k<7?-.42:0,zt=k>24?.6:.85;if(n.mode==="capture"||k<11)v=et*zt+G*vt,y=rt*zt+Q*vt,m=!0,p=fn*(k>24?.95:.82);else if(m){v=v*.84+et*.26,y=y*.84+rt*.26;const tt=Math.hypot(v,y)||1;v/=tt,y/=tt,p=Math.max(fn*.9,p*.86)}else v=et*zt+G*vt,y=rt*zt+Q*vt,m=!0,p=fn*.82;if(n.mode==="capture"){const tt=c.x-s.pos.x,gt=c.z-s.pos.z,st=Math.hypot(tt,gt)||1;st>5.6&&(v=v*.25+tt/st*.85,y=y*.25+gt/st*.85)}}else p=_r}if(o&&o.alive&&!n.visible&&n.alertT>0&&n.mode==="advance"){const I=o.pos.x-s.pos.x,z=o.pos.z-s.pos.z,k=Math.hypot(I,z)||1;m?(v=v*.45+I/k*.75,y=y*.45+z/k*.75,p=Math.min(p,fn*.92)):(v=I/k,y=z/k,m=!0,p=fn*.9)}n.nadeDodgeT>0&&(n.nadeDodgeT-=e,s.crouched=!1,v=n.nadeDodgeX,y=n.nadeDodgeZ,m=!0,p=_r);let E=0,T=0;if(!s.crouched)for(const I of t.units){if(I===s||!I.alive||I.team!==r)continue;const z=s.pos.x-I.pos.x,k=s.pos.z-I.pos.z,G=z*z+k*k;if(G>Cs*Cs||G<1e-6)continue;const Q=Math.sqrt(G),et=(Cs-Q)/Cs;E+=z/Q*et,T+=k/Q*et}const P=Math.hypot(E,T);if(P>.02){const I=E/P,z=T/P,k=Math.min(1,P)*.95;m?(v=v*.6+I*k,y=y*.6+z*k):P>.3&&(v=I,y=z,m=!0,p=fn*.7)}if(n.bubbleCooldown-=e,s.bubbleT<=0){if(s.startle>.85&&n.bubbleCooldown<=0&&Math.random()<.5)Os(s,Math.random()<.6?"我帽子!":"哎哟!");else if(n.bubbleCooldown<=0&&(!n.visible||n.mode==="advance")&&m&&Math.random()<e*.075){const I=Math.random();Os(s,I<.4?"冲啊!":I<.7?"跟上!":"!")}}if(n.stuckTimer+=e,n.stuckTimer>=1.5){const I=Math.hypot(s.pos.x-n.stuckX,s.pos.z-n.stuckZ);if(m&&I<.5){n.wantJump=!0,n.avoidSign=Math.random()<.5?-1:1,n.repathTimer=0;const z=Math.atan2(v,y)+n.avoidSign*Ut(.9,1.9);v=Math.sin(z),y=Math.cos(z)}n.stuckTimer=0,n.stuckX=s.pos.x,n.stuckZ=s.pos.z}if(m){const I=k_(v,y,s,t,n.avoidSign);v=I.x,y=I.z}const S=n.wantJump;n.wantJump=!1;const M=m?v:0,L=m?y:0,H=$h(s.pos,s.vel,M,L,p,S,e,.42,i,s.grounded);s.grounded=H.grounded,s.inWater=H.inWater;let R=s.yaw,U=6;if(o&&o.alive&&n.visible?(R=Math.atan2(o.pos.x-s.pos.x,o.pos.z-s.pos.z),U=8.5):o&&o.alive&&n.alertT>0?(R=Math.atan2(o.pos.x-s.pos.x,o.pos.z-s.pos.z),U=11):n.mode==="cover"&&o&&o.alive?(R=Math.atan2(o.pos.x-s.pos.x,o.pos.z-s.pos.z),U=9):m&&(R=Math.atan2(v,y),U=7),s.yaw=Xg(s.yaw,R,ee(e*U,0,1)),o&&o.alive&&n.visible&&n.nadeThrowT<=0){if(n.reaction<=0){const I=Math.hypot(o.pos.x-s.pos.x,o.pos.z-s.pos.z);if(n.burstCooldown-=e,n.burstLeft<=0&&n.burstCooldown<=0&&(n.burstLeft=I<18?7+Math.floor(Math.random()*5):6+Math.floor(Math.random()*4),n.fireTimer=0),n.burstLeft>0){n.fireTimer-=e;let z=0;for(;n.fireTimer<=0&&n.burstLeft>0&&z++<3;)n.fireTimer+=.12,n.burstLeft--,H_(s,o,t,D||m),n.burstLeft===0&&(n.burstCooldown=I<14?Ut(.28,.52):Ut(.42,.85))}}}else n.burstLeft=0}function Ct(s){const t=document.getElementById(s);if(!t)throw new Error("missing element #"+s);return t}class X_{constructor(t){this.game=t,this.miniCtx=this.miniCanvas.getContext("2d");const e=Ct("flags");At.forEach((n,i)=>{const r=document.createElement("div");r.className="flag-token",r.dataset.i=String(i),r.innerHTML=`<span>${n.id}</span><div class="fl-bar"><i></i></div>`,e.appendChild(r);const o=r.querySelector(".fl-bar i");this.flagEls.push({token:r,bar:o,ownerCls:"",barW:-1})}),At.forEach((n,i)=>{const r=document.createElement("button");r.className="deploy-marker",r.innerHTML=`<span>${n.id}</span><small>${n.desc}</small>`,r.addEventListener("click",()=>this.game.selectDeploy(i)),this.deployMarkersEl.appendChild(r),this.markerEls.push(r)}),At.forEach((n,i)=>{const r=document.createElement("button");r.className="deploy-pt",r.textContent=`${n.id} ${n.desc}`,r.addEventListener("click",()=>this.game.selectDeploy(i)),this.deployPointsEl.appendChild(r),this.dpEls.push(r)}),this.btnDeploy.addEventListener("click",()=>this.game.confirmDeploy()),Ct("btn-start").addEventListener("click",()=>this.game.startGame()),Ct("btn-resume").addEventListener("click",()=>this.game.resume()),Ct("btn-again").addEventListener("click",()=>this.game.restart()),Ct("btn-menu").addEventListener("click",()=>this.game.backToMenu())}hud=Ct("hud");tnumBlue=Ct("tnum-blue");tnumRed=Ct("tnum-red");tbarBlue=Ct("tbar-blue");tbarRed=Ct("tbar-red");bleed=Ct("bleed");caps=Ct("caps");crosshair=Ct("crosshair");hitmarker=Ct("hitmarker");killPopupEl=Ct("kill-popup");toastEl=Ct("toast");killfeed=Ct("killfeed");hpFill=Ct("hp-fill");hpNum=Ct("hp-num");wpnName=Ct("wpn-name");ammoMag=Ct("ammo-mag");ammoMax=Ct("ammo-max");reloadBar=Ct("reload-bar");reloadFill=Ct("reload-fill");nadesEl=Ct("nades");viewMode=Ct("view-mode");muteTag=Ct("mute-tag");vignette=Ct("vignette");deathBanner=Ct("death-banner");ticketsEl=Ct("tickets");dmgArcEl=Ct("dmg-arc");scorePopsEl=Ct("score-pops");scoreNum=Ct("score-num");miniCanvas=Ct("minimap");miniCtx;minimapBase=null;dmgArcT=0;scoreSig=-1;pulseKey="";startScreen=Ct("start-screen");pauseScreen=Ct("pause-screen");deployScreen=Ct("deploy-screen");resultScreen=Ct("result-screen");scoreboard=Ct("scoreboard");boardBody=Ct("board-body");deployMarkersEl=Ct("deploy-markers");deployPointsEl=Ct("deploy-points");btnDeploy=Ct("btn-deploy");flagEls=[];markerEls=[];dpEls=[];hitT=0;popupT=0;toastT=0;capSig="";capTimer=0;nadeSig="";deployKey="";boardTimer=0;bleedKey="";showToast(t,e=2.6){this.toastEl.textContent=t,this.toastEl.classList.add("show"),this.toastT=e}killPopup(t,e){this.killPopupEl.textContent=t,this.killPopupEl.classList.add("show"),this.killPopupEl.classList.toggle("head",e),this.popupT=1.5}feed(t){const e=document.createElement("div");for(e.className="kf-row",e.innerHTML=t,this.killfeed.prepend(e);this.killfeed.children.length>5;)this.killfeed.lastElementChild?.remove();window.setTimeout(()=>e.remove(),4800)}hitMarker(t){this.hitT=Math.max(this.hitT,.17),this.hitmarker.classList.add("show"),this.hitmarker.classList.toggle("head",t)}damageFlash(){this.vignette.style.opacity="0.95",window.setTimeout(()=>{this.vignette.style.opacity="0"},110)}damageDir(t){const e=this.dmgArcEl.firstElementChild;e&&(e.style.transform=`rotate(${t}rad)`),this.dmgArcEl.classList.remove("show"),this.dmgArcEl.offsetWidth,this.dmgArcEl.classList.add("show"),this.dmgArcT=1.05}scorePop(t,e,n){const i=document.createElement("div");i.className=`score-pop ${n}`;const r=document.createElement("b");r.textContent=t;const o=document.createElement("span");for(o.textContent=e,i.appendChild(r),i.appendChild(o),this.scorePopsEl.appendChild(i);this.scorePopsEl.children.length>5;)this.scorePopsEl.firstElementChild?.remove();window.setTimeout(()=>i.remove(),1750)}nadeWarnEl=Ct("nade-warn");nadeWarnOn=!1;buildMinimapBase(){const e=document.createElement("canvas");e.width=420,e.height=420;const n=e.getContext("2d"),i=.82,r=c=>420/2+c*i,o=c=>420/2+c*i;n.fillStyle="#33543a",n.fillRect(0,0,420,420),n.beginPath(),Ue.forEach((c,h)=>{h===0?n.moveTo(r(c[0]),o(c[1])):n.lineTo(r(c[0]),o(c[1]))}),n.closePath();const a=n.createLinearGradient(0,0,420,420);a.addColorStop(0,"#82cb68"),a.addColorStop(.55,"#6fba5b"),a.addColorStop(1,"#5da54f"),n.fillStyle=a,n.fill(),n.save(),n.clip();const l=[[36,"rgba(126, 190, 92, 0.55)"],[28,"rgba(146, 210, 104, 0.7)"],[20,"rgba(168, 224, 120, 0.8)"],[14,"rgba(188, 234, 136, 0.88)"],[10.2,"rgba(210, 244, 158, 0.95)"]];for(const[c,h]of l)n.fillStyle=h,n.beginPath(),n.arc(r(0),o(0),c*i,0,Math.PI*2),n.fill();for(const c of Ka)n.fillStyle="rgba(160, 190, 110, 0.55)",n.beginPath(),n.arc(r(c.x),o(c.z),c.r*i,0,Math.PI*2),n.fill();n.lineCap="round",n.lineJoin="round";for(const c of[-1,1])for(const[h,u]of[[12*i,"#e6d3a0"],[6.8*i,"#55b9ec"]]){n.strokeStyle=u,n.lineWidth=h,n.beginPath();let d=!0;for(let f=64;f<=198;f+=3){const g=c*f,_=r(g),m=o(Me(g));d?(n.moveTo(_,m),d=!1):n.lineTo(_,m)}n.stroke()}for(const c of Nr)n.strokeStyle="rgba(240, 232, 204, 0.96)",n.lineWidth=5,n.beginPath(),n.moveTo(r(c.x),o(Me(c.x)-5.2)),n.lineTo(r(c.x),o(Me(c.x)+5.2)),n.stroke();n.strokeStyle="rgba(120, 92, 56, 0.85)",n.lineWidth=2.2;for(const c of zr)n.beginPath(),c.pts.forEach((h,u)=>{u===0?n.moveTo(r(h[0]),o(h[1])):n.lineTo(r(h[0]),o(h[1]))}),n.stroke();n.fillStyle="#d9dee4",n.strokeStyle="#7d8794",n.lineWidth=1.8;for(const c of ji){const h=r(c.x-c.halfW),u=o(c.z-c.halfL-c.ramp),d=c.halfW*2*i,f=(c.halfL+c.ramp)*2*i;n.fillRect(h,u,d,f),n.strokeRect(h,u,d,f)}n.strokeStyle="#dcb271";for(const c of Fr){const h=Ja(c.pts,6);n.lineWidth=Math.max(2.4,c.width*i*.9),n.beginPath(),h.forEach((u,d)=>{d===0?n.moveTo(r(u.x),o(u.z)):n.lineTo(r(u.x),o(u.z))}),n.stroke()}n.fillStyle="#8d96a3",n.strokeStyle="rgba(30, 40, 56, 0.55)",n.lineWidth=1.4;for(const c of this.game.world.mapRects){const h=r(c.minX),u=o(c.minZ),d=(c.maxX-c.minX)*i,f=(c.maxZ-c.minZ)*i;n.fillRect(h,u,d,f),n.strokeRect(h,u,d,f)}n.restore(),n.strokeStyle="rgba(255,255,255,0.92)",n.lineWidth=3,n.beginPath(),Ue.forEach((c,h)=>{h===0?n.moveTo(r(c[0]),o(c[1])):n.lineTo(r(c[0]),o(c[1]))}),n.closePath(),n.stroke(),n.fillStyle="#e6473d",n.beginPath(),n.arc(r(qe.x),o(qe.z),4.5,0,Math.PI*2),n.fill(),n.fillStyle="#ffffff",n.font="bold 11px Arial, sans-serif",n.textAlign="center",n.textBaseline="middle",n.fillText("塔",r(qe.x),o(qe.z)+.5),n.fillStyle="rgba(255,255,255,0.9)",n.font="bold 20px Arial, sans-serif",n.fillText("N",420/2,22),this.minimapBase=e}drawMinimap(){const t=this.game;this.minimapBase||this.buildMinimapBase();const e=this.miniCtx,n=420,i=.82,r=l=>n/2+l*i,o=l=>n/2+l*i;e.drawImage(this.minimapBase,0,0);for(const l of t.grenadeMarkers()){const c=r(l.x),h=o(l.z);if(l.team===It){const u=1-Math.max(0,Math.min(1,l.fuse/1.7));e.strokeStyle=`rgba(255, 70, 60, ${.55+.45*Math.sin(t.time*16)})`,e.lineWidth=2.4,e.beginPath(),e.arc(c,h,5+u*9,0,Math.PI*2),e.stroke(),e.fillStyle="#ff3b30",e.beginPath(),e.arc(c,h,3.2,0,Math.PI*2),e.fill()}else e.fillStyle="#8dff9f",e.beginPath(),e.arc(c,h,3.2,0,Math.PI*2),e.fill()}for(const l of t.units)!l.alive||l.isPlayer||l.team!==_t||(e.fillStyle="#a8c8ff",e.beginPath(),e.arc(r(l.pos.x),o(l.pos.z),4.2,0,Math.PI*2),e.fill());for(const l of t.units){if(!l.alive||l.team!==It)continue;const c=l.spotT>0,h=t.time-l.lastShotTime<1.4;if(!c&&!h)continue;const u=r(l.pos.x),d=o(l.pos.z);c?(e.fillStyle="#ff2d2d",e.beginPath(),e.moveTo(u,d-9),e.lineTo(u-7.5,d+5),e.lineTo(u+7.5,d+5),e.closePath(),e.fill(),e.strokeStyle="rgba(255,255,255,0.95)",e.lineWidth=1.6,e.stroke()):(e.fillStyle="#ff6a58",e.beginPath(),e.arc(u,d,4.6,0,Math.PI*2),e.fill())}e.font="bold 18px Arial, sans-serif",e.textAlign="center",e.textBaseline="middle";for(let l=0;l<At.length;l++){const c=At[l],h=t.pointOwner[l],u=r(c.x),d=o(c.z);e.beginPath(),e.arc(u,d,14.5,0,Math.PI*2),e.fillStyle=h===_t?"#2f6bff":h===It?"#f2544a":"#7b8798",e.fill(),e.lineWidth=3,e.strokeStyle=t.contested[l]?"#ffd23f":"rgba(255,255,255,0.9)",e.stroke(),e.fillStyle="#ffffff",e.fillText(c.id,u,d+1)}const a=t.player;if(a.alive&&(t.state==="playing"||t.state==="dead"||t.state==="deploy")){const l=t.playerState.yaw,c=Math.atan2(-Math.cos(l),-Math.sin(l));e.save(),e.translate(r(a.pos.x),o(a.pos.z)),e.rotate(c),e.fillStyle="#ffffff",e.strokeStyle="#1c2430",e.lineWidth=2.2,e.beginPath(),e.moveTo(12,0),e.lineTo(-8,-7.5),e.lineTo(-3.5,0),e.lineTo(-8,7.5),e.closePath(),e.fill(),e.stroke(),e.restore()}}syncPhase(){const t=this.game;this.startScreen.classList.toggle("hidden",t.state!=="menu"),this.resultScreen.classList.toggle("hidden",t.state!=="result"),this.pauseScreen.classList.toggle("hidden",!(t.paused&&t.state!=="menu"&&t.state!=="result")),this.deployScreen.classList.toggle("hidden",t.state!=="deploy"),this.deathBanner.classList.toggle("hidden",t.state!=="dead");const e=t.state==="playing"||t.state==="dead"||t.state==="deploy";this.hud.classList.toggle("hidden",!e),this.hud.classList.toggle("deploy-mode",t.state==="deploy"),this.hud.classList.toggle("dead-mode",t.state==="dead"),this.muteTag.classList.toggle("hidden",!t.sfx.muted),this.crosshair.style.display=t.state==="playing"&&t.player.alive?"block":"none",t.state==="deploy"&&(this.deployKey="",this.capSig=""),(t.state==="deploy"||t.state==="menu"||t.state==="result")&&(this.dmgArcT=0,this.dmgArcEl.classList.remove("show")),this.renderBoard()}boardVisible(t){this.scoreboard.classList.toggle("hidden",!t),t&&this.renderBoard()}renderBoard(){const t=this.game,e=[];e.push('<div class="board-points">'),At.forEach((n,i)=>{const r=t.pointOwner[i],o=r===_t?"blue":r===It?"red":"",a=t.contested[i]?" · 争夺":"";e.push(`<div class="board-pt ${o}">${n.id} · ${r===null?"中立":Ar[r]}${a}</div>`)}),e.push("</div>"),e.push(`<div style="text-align:center;font-size:13px;color:#64748b;font-weight:700;margin-bottom:4px">我方击杀 ${t.units.filter(n=>n.team===_t).reduce((n,i)=>n+i.kills,0)} · 敌方击杀 ${t.units.filter(n=>n.team===It).reduce((n,i)=>n+i.kills,0)}</div>`),e.push('<div class="board-cols">');for(const n of[_t,It]){const i=t.units.filter(r=>r.team===n&&(!r.isPlayer||!0)).sort((r,o)=>o.kills-r.kills||r.deaths-o.deaths);e.push(`<div class="board-col ${n===_t?"blue":"red"}"><h3>${Ar[n]} · 兵力票 ${Math.ceil(t.tickets[n])}</h3>`),e.push('<table class="board-table"><tr><th>士兵</th><th class="num">击杀</th><th class="num">阵亡</th><th class="num">占点</th></tr>');for(const r of i)e.push(`<tr class="${r.isPlayer?"me":""}"><td>${r.isPlayer?"★ 你":r.name}</td><td class="num">${r.kills}</td><td class="num">${r.deaths}</td><td class="num">${r.captures}</td></tr>`);e.push("</table></div>")}e.push("</div>"),this.boardBody.innerHTML=e.join("")}showResult(t){const e=this.game,n=Ct("result-title");n.textContent=t.win?"胜利！":"战败…",n.classList.toggle("lose",!t.win),Ct("result-sub").textContent=t.reason;const i=Math.max(0,Math.round(e.tickets[_t])),r=Math.max(0,Math.round(e.tickets[It]));Ct("rt-blue").style.width=`${i/Qn*100}%`,Ct("rt-red").style.width=`${r/Qn*100}%`,Ct("rt-num-blue").textContent=String(i),Ct("rt-num-red").textContent=String(r);const o=Math.floor(t.duration/60),a=Math.floor(t.duration%60),l=e.player;Ct("result-stats").innerHTML=`
      <div class="rs-item"><div class="rs-val">${l.kills}</div><div class="rs-label">击杀</div></div>
      <div class="rs-item"><div class="rs-val">${l.deaths}</div><div class="rs-label">阵亡</div></div>
      <div class="rs-item"><div class="rs-val">${l.captures}</div><div class="rs-label">占点</div></div>
      <div class="rs-item"><div class="rs-val">${e.score}</div><div class="rs-label">得分</div></div>
      <div class="rs-item"><div class="rs-val">${o}:${String(a).padStart(2,"0")}</div><div class="rs-label">用时</div></div>`,this.syncPhase()}update(t){const e=this.game;if(this.hitT>0&&(this.hitT-=t,this.hitT<=0&&this.hitmarker.classList.remove("show")),this.popupT>0&&(this.popupT-=t,this.popupT<=0&&this.killPopupEl.classList.remove("show")),this.toastT>0&&(this.toastT-=t,this.toastT<=0&&this.toastEl.classList.remove("show")),this.dmgArcT>0&&(this.dmgArcT-=t,this.dmgArcT<=0&&this.dmgArcEl.classList.remove("show")),!(e.state==="playing"||e.state==="dead"||e.state==="deploy"))return;const i=Math.max(0,Math.round(e.tickets[_t])),r=Math.max(0,Math.round(e.tickets[It]));this.tnumBlue.textContent!==String(i)&&(this.tnumBlue.textContent=String(i)),this.tnumRed.textContent!==String(r)&&(this.tnumRed.textContent=String(r)),this.tbarBlue.style.width=`${i/Qn*100}%`,this.tbarRed.style.width=`${r/Qn*100}%`;const o=i>0&&i<Sc,a=r>0&&r<Sc,l=`${o}${a}`;l!==this.pulseKey&&(this.pulseKey=l,this.ticketsEl.classList.toggle("pulse-low",o||a),this.ticketsEl.classList.toggle("pulse-low-blue",o),this.ticketsEl.classList.toggle("pulse-low-red",a)),this.scoreSig!==e.score&&(this.scoreSig=e.score,this.scoreNum.textContent=String(e.score)),e.state!=="deploy"&&this.drawMinimap();let c=0,h=0;for(let E=0;E<At.length;E++){const T=this.flagEls[E],P=e.pointOwner[E];P===_t?c++:P===It&&h++;const S=`flag-token${P===_t?" owner-blue":P===It?" owner-red":""}${e.contested[E]?" contested":""}`;T.ownerCls!==S&&(T.token.className=S,T.ownerCls=S);const M=e.capTeam[E],L=e.control[E];let H=0;if(M!==null){const R=M===_t?(L+1)/2:(1-L)/2;H=Math.round(Math.max(0,Math.min(1,R))*100)}T.barW!==H&&(T.bar.style.width=`${H}%`,T.bar.style.background=M===It?"#ffb03a":"#ffd23f",T.barW=H)}let u=`双方据点 ${c} : ${h}`,d="";c>h?(u=`蓝队据点领先 ${c}:${h} · 红队每 2 秒 -${c-h} 票`,d="bleed-blue"):h>c&&(u=`红队据点领先 ${h}:${c} · 蓝队每 2 秒 -${h-c} 票`,d="bleed-red");const f=u+d;f!==this.bleedKey&&(this.bleedKey=f,this.bleed.textContent=u,this.bleed.className=d);let g=!1;if(e.state==="playing"&&e.player.alive){for(const E of e.grenadeMarkers())if(E.team===It&&Math.hypot(E.x-e.player.pos.x,E.z-e.player.pos.z)<13){g=!0;break}}if(g!==this.nadeWarnOn&&(this.nadeWarnOn=g,this.nadeWarnEl.classList.toggle("show",g)),this.capTimer-=t,this.capTimer<=0){this.capTimer=.1;const E=[];let T="";for(let P=0;P<At.length;P++){const S=e.control[P],M=e.capTeam[P],L=At[P];if(e.contested[P])E.push(`<div class="cap-row contested">⚔ ${L.id} ${L.desc} · 争夺中</div>`),T+=`c${P}|`;else if(M!==null){const H=M===_t?(S+1)/2:(1-S)/2;if(H>.004&&H<.996){const R=Math.round(H*100),U=M===_t?"blue":"red";E.push(`<div class="cap-row ${U}">${Ar[M]}占领 ${L.id} ${L.desc}<div class="cap-bar"><i style="width:${R}%"></i></div>${R}%</div>`),T+=`${P}${M}${R}|`}}}E.length>3&&(E.length=3),T!==this.capSig&&(this.capSig=T,this.caps.innerHTML=E.join(""))}e.state==="playing"&&e.player.alive&&(this.crosshair.style.setProperty("--gap",`${e.playerState.gap.toFixed(1)}px`),this.crosshair.style.opacity=e.playerState.chuting?"0":"1");const _=e.player,m=Math.max(0,Math.round(_.health));this.hpFill.style.width=`${m}%`,this.hpFill.classList.toggle("low",m<=35),this.hpNum.textContent!==String(m)&&(this.hpNum.textContent=String(m));const p=e.playerState,v=Xe[p.weapon];this.wpnName.textContent!==v.name&&(this.wpnName.textContent=v.name);const y=p.ammo[p.weapon];if(this.ammoMag.textContent!==String(y)&&(this.ammoMag.textContent=String(y)),this.ammoMax.textContent!==String(v.magSize)&&(this.ammoMax.textContent=String(v.magSize)),this.ammoMag.classList.toggle("low",y<=Math.ceil(v.magSize*.25)),p.reloading){this.reloadBar.classList.remove("hidden");const E=1-Math.max(0,p.reloadT)/p.reloadTotal;this.reloadFill.style.width=`${Math.round(E*100)}%`}else this.reloadBar.classList.contains("hidden")||this.reloadBar.classList.add("hidden");const x=`${p.grenades}`;if(x!==this.nadeSig){this.nadeSig=x;let E="";for(let T=0;T<3;T++)E+=`<span class="nade-dot${T<p.grenades?"":" empty"}"></span>`;this.nadesEl.innerHTML=E}const D=p.view==="fps"?"FPS":"TPS";this.viewMode.textContent!==D&&(this.viewMode.textContent=D),e.state==="deploy"?this.updateDeploy():this.scoreboard.classList.contains("hidden")||(this.boardTimer-=t,this.boardTimer<=0&&(this.boardTimer=.4,this.renderBoard()))}updateDeploy(){const t=this.game,e=window.innerWidth,n=window.innerHeight;t.engine.camera;const i={x:0,y:0,z:0};let r=`${t.deploySelection}|`;for(let o=0;o<At.length;o++){const a=At[o];t.engine.camera.position.clone();const l=t.projectPoint(a.x,a.y+1.5,a.z,i),c=this.markerEls[o];c.style.left=`${Math.round(l.x*e)}px`,c.style.top=`${Math.round(l.y*n)}px`;const h=t.pointOwner[o],u=t.canDeployAt(o),d=t.deploySelection===o,f=`deploy-marker${h===_t?" owner-blue":h===It?" owner-red":""}${u?"":" locked"}${d?" selected":""}`;c.className!==f&&(c.className=f);const g=this.dpEls[o],_=`deploy-pt${h===_t?" owner-blue":h===It?" owner-red":""}${u?"":" locked"}${d?" selected":""}`;g.className!==_&&(g.className=_),g.disabled=!u,r+=`${h},${u},${d};`}if(r!==this.deployKey){this.deployKey=r,this.btnDeploy.disabled=t.deploySelection<0||!t.canDeployAt(t.deploySelection);const o=t.deploySelection;this.btnDeploy.textContent=o>=0?`空降部署 → ${At[o].id} ${At[o].desc}`:"空降部署"}}}const Io=3,Y_=18;function q_(){return{view:"fps",yaw:-Math.PI/2,pitch:0,ads:!1,adsAmt:0,weapon:"rifle",ammo:{rifle:Xe.rifle.magSize,pistol:Xe.pistol.magSize},cooldown:{rifle:0,pistol:0},reloading:!1,reloadT:0,reloadTotal:1,reloadWeapon:"rifle",switchT:0,grenades:3,grenadeCooldown:0,shake:0,bobPhase:0,bobAmt:0,chuting:!1,sprinting:!1,gap:9,recoilKick:0,swayX:0,swayY:0,lookDX:0,lookDY:0,startle:0,recoilDebtPitch:0,recoilDebtYaw:0,spotCooldown:0,crouch:!1,crouchAmt:0,nadeHold:!1,nadeHoldT:0,nadeRegen:0}}const $_=["你","阿蓝","小钴","布丁","铁蛋","豆芽","蓝胖","闪电","糯米","雷达","小弯","海盐"],Z_=["红胡子","番茄","辣条","小椒","炭头","年糕","辣酱","火苗","红桃","铁锤","赤豆","辣椒"],sn=new C,Uo=new C,No=new C,zo=new C,Fo=new C(0,0,0);function K_(s,t,e,n,i,r){const o=s.x-e,a=s.y-n,l=s.z-i,c=o*t.x+a*t.y+l*t.z,h=o*o+a*a+l*l-r*r,u=c*c-h;if(u<0)return null;const d=-c-Math.sqrt(u);return d>.02?d:null}function J_(s,t,e,n,i,r,o){const a=s.x-e,l=s.z-n,c=t.x*t.x+t.z*t.z;if(c<1e-9)return null;const h=2*(a*t.x+l*t.z),u=a*a+l*l-i*i,d=h*h-4*c*u;if(d<0)return null;const f=Math.sqrt(d);let g=(-h-f)/(2*c);if(g<=.02)return null;const _=s.y+t.y*g;return _>=r&&_<=o?g:null}class j_{constructor(t){this.canvas=t,this.engine=new qg(t),this.world=new f_(this.engine.scene),this.effects=new __(this.engine.scene),this.grenades=new x_(this.engine.scene),this.hud=new X_(this),this.initNadePreview(),this.initOverlayPools(),this.prevBubble=new Array(24).fill(0),this.engine.onUnlock=()=>{this.state==="playing"&&!this.paused&&this.pause()},this.vm=C_(),this.vm.group.rotation.y=Math.PI,this.vm.group.scale.setScalar(.78),this.vmRoot.add(this.vm.group),this.engine.camera.add(this.vmRoot),this.vmRoot.visible=!1,this.buildUnits(),this.aiCtx={world:this.world,units:this.units,time:0,control:this.control,pointOwner:this.pointOwner,getPathToPoint:(e,n,i,r)=>r_(e,n,i,r),aiShoot:(e,n,i)=>this.aiShoot(e,n,i),stats:{coverEntries:0,peeks:0,coverFails:0,crouchHides:0},coverClaims:new Int32Array(this.world.coverPoints.length).fill(-1),throwGrenade:(e,n,i)=>this.aiThrowGrenade(e,n,i),activeGrenades:()=>this.grenadeMarkers()},this.resetMatch(),this.state="menu",this.hud.syncPhase(),this.engine.start((e,n)=>this.frame(e,n))}engine;world;effects;grenades;sfx=new Br;hud;state="menu";paused=!1;timeScale=1;tickets=[Qn,Qn];control=[...Ac];pointOwner=[_t,null,null,It];contested=[!1,!1,!1,!1];capTeam=[null,null,null,null];bleedTimer=0;matchTime=0;time=0;units=[];player;playerState=q_();aiCtx;corpses=[];freeRigs=[[],[]];deathTimer=0;deathCorpse=null;deathOrbit=0;lastKiller="";killerId=-1;deploySelection=-1;score=0;aimPoint=new C;aimPointValid=!1;tpsCamDist=99;tpsSelfHidden=!1;lastLaunch=null;bubbleTotal=0;dmgArcAngle=0;dmgArcT=0;prevBubble=[];spotPool=[];nadeDots=[];nadeDotMat=new Ce({color:16769126,transparent:!0,opacity:.92,depthTest:!1,depthWrite:!1});nadeRing;nadeWarnRings=[];nadeLandPos=new C;nadeLandValid=!1;nadePreviewOn=!1;chainDepth=0;nadeTickT=0;bubblePool=[];bubbleMats=new Map;vmRoot=new xe;vm;boardOpen=!1;godMode=!1;buildUnits(){for(let t=0;t<24;t++){const e=t<12?_t:It,n=t===0,i={id:t,team:e,isPlayer:n,name:e===_t?$_[t]:Z_[t-12],pos:new C,vel:new C,yaw:e===_t?Math.PI/2:-Math.PI/2,health:100,alive:!0,spawnProtect:0,grounded:!0,inWater:!1,rig:null,walkPhase:0,moveAmt:0,recoil:0,startle:0,animTime:Math.random()*10,flashTimer:0,aimPitch:0,isChuting:!1,crouched:!1,kills:0,deaths:0,captures:0,lastDamageTime:-99,lastShotTime:-99,respawnTimer:0,bubbleText:"",bubbleT:0,spotT:0,ai:n?null:U_()};this.units.push(i)}this.player=this.units[0]}initNadePreview(){const t=new an(.085,6,5);for(let i=0;i<30;i++){const r=new Tt(t,this.nadeDotMat);r.visible=!1,r.renderOrder=32,r.frustumCulled=!1,this.engine.scene.add(r),this.nadeDots.push(r)}const e=new ii(1.55,1.95,32);e.rotateX(-Math.PI/2),this.nadeRing=new Tt(e,new Ce({color:6094730,transparent:!0,opacity:.9,side:Ie,depthTest:!1,depthWrite:!1})),this.nadeRing.visible=!1,this.nadeRing.renderOrder=31,this.nadeRing.frustumCulled=!1,this.engine.scene.add(this.nadeRing);const n=new ii(.94,1,40);n.rotateX(-Math.PI/2);for(let i=0;i<4;i++){const r=new Tt(n,new Ce({color:16726832,transparent:!0,opacity:.7,depthWrite:!1}));r.visible=!1,r.renderOrder=29,r.frustumCulled=!1,this.engine.scene.add(r),this.nadeWarnRings.push(r)}}initOverlayPools(){const t=new Hs(.36,.66,4);t.rotateX(Math.PI);const e=new Ce({color:16723245,depthTest:!1,depthWrite:!1,transparent:!0,opacity:.96});for(let n=0;n<12;n++){const i=new Tt(t,e);i.visible=!1,i.renderOrder=30,i.frustumCulled=!1,this.engine.scene.add(i),this.spotPool.push(i)}for(let n=0;n<10;n++){const i=new Rh(new Ir({transparent:!0,depthWrite:!1}));i.visible=!1,i.renderOrder=25,this.engine.scene.add(i),this.bubblePool.push(i)}}bubbleMat(t){let e=this.bubbleMats.get(t);if(!e){const n=document.createElement("canvas");n.width=256,n.height=128;const i=n.getContext("2d");i.fillStyle="rgba(255,255,255,0.96)",i.strokeStyle="#1c2430",i.lineWidth=8,i.beginPath();const r=26;i.moveTo(22+r,14),i.arcTo(234,14,234,90,r),i.arcTo(234,90,22,90,r),i.arcTo(22,90,22,14,r),i.arcTo(22,14,234,14,r),i.closePath(),i.fill(),i.stroke(),i.beginPath(),i.moveTo(100,88),i.lineTo(128,120),i.lineTo(150,88),i.closePath(),i.fillStyle="rgba(255,255,255,0.96)",i.fill(),i.strokeStyle="#1c2430",i.stroke(),i.fillStyle="#1c2430",i.font='bold 50px "Microsoft YaHei", Arial, sans-serif',i.textAlign="center",i.textBaseline="middle",i.fillText(t,128,54);const o=new Ph(n);o.colorSpace=Be;const a=new Ir({map:o,transparent:!0,depthWrite:!1}),l=t.length<=1?.95:.72+t.length*.42;e={mat:a,w:l,h:l*.5},this.bubbleMats.set(t,e)}return e}acquireRig(t){const n=this.freeRigs[t].pop();if(n)return n.root.visible=!0,n;const i=A_(t,"rifle");return this.engine.scene.add(i.root),i}releaseRig(t){tl(t),t.root.visible=!1,this.freeRigs[t.team].push(t)}findSpawn(t,e,n,i,r=1.3){for(let a=0;a<24;a++){const l=Math.random()*Math.PI*2,c=r+Math.sqrt(Math.random())*n,h=t+Math.cos(l)*c,u=e+Math.sin(l)*c,d=De(h,u);if(!(i!==void 0&&Math.abs(d-i)>1.4)&&!this.world.isBlocked(h,u,.62,d)&&Ze(h,u,1.5))return new C(h,d,u)}const o=t+(t<=0?2.4:-2.4);return new C(o,De(o,e+1.5),e+1.5)}resetMatch(){this.sfx.resume(),this.effects.clear(),this.grenades.clear();for(const e of this.world.explosives)e.alive=!0,e.mesh.visible=!0;this.chainDepth=0,this.aiCtx.stats.coverEntries=0,this.aiCtx.stats.peeks=0,this.aiCtx.stats.coverFails=0,this.aiCtx.stats.crouchHides=0,this.aiCtx.coverClaims.fill(-1);for(const e of this.corpses)Do(e),this.releaseRig(e.rig);this.corpses.length=0,this.deathCorpse=null;for(const e of this.units)e.rig&&(this.releaseRig(e.rig),e.rig=null);this.tickets[0]=Qn,this.tickets[1]=Qn,this.bleedTimer=0,this.matchTime=0,this.time=0,this.timeScale=1,this.deathTimer=0,this.deploySelection=-1,this.lastKiller="",this.killerId=-1,this.score=0,this.aimPointValid=!1,this.tpsCamDist=99,this.tpsSelfHidden=!1,this.lastLaunch=null,this.bubbleTotal=0,this.dmgArcAngle=0,this.dmgArcT=0;for(let e=0;e<this.prevBubble.length;e++)this.prevBubble[e]=0;for(let e=0;e<At.length;e++)this.control[e]=Ac[e],this.pointOwner[e]=e===0?_t:e===At.length-1?It:null,this.contested[e]=!1,this.capTeam[e]=null;for(const e of this.units){if(e.alive=!0,e.health=100,e.vel.set(0,0,0),e.kills=0,e.deaths=0,e.captures=0,e.lastDamageTime=-99,e.lastShotTime=-99,e.respawnTimer=0,e.spawnProtect=1.2,e.grounded=!0,e.inWater=!1,e.walkPhase=0,e.moveAmt=0,e.recoil=0,e.startle=0,e.flashTimer=0,e.aimPitch=0,e.isChuting=!1,e.crouched=!1,e.animTime=Math.random()*10,e.bubbleText="",e.bubbleT=0,e.spotT=0,e.isPlayer){const i=this.findSpawn(-184,-4,.05,.5,.05);e.pos.copy(i),e.yaw=Math.PI/2}else if(e.team===_t){const i=this.findSpawn(-183,-4+(e.id-6.5)*.78,.65,.5,.55);e.pos.copy(i),e.yaw=Math.PI/2}else{const i=this.findSpawn(183,6+(e.id-17.5)*.78,.65,.5,.55);e.pos.copy(i),e.yaw=-Math.PI/2}const n=this.acquireRig(e.team);Zi(n,"rifle"),n.chute.visible=!1,n.root.position.copy(e.pos),n.root.rotation.y=e.yaw,n.root.scale.set(1,1,1),n.root.visible=!0,e.rig=n}const t=this.playerState;t.yaw=-Math.PI/2,t.pitch=0,t.ads=!1,t.adsAmt=0,t.weapon="rifle",t.ammo.rifle=Xe.rifle.magSize,t.ammo.pistol=Xe.pistol.magSize,t.cooldown.rifle=0,t.cooldown.pistol=0,t.reloading=!1,t.reloadT=0,t.switchT=0,t.grenades=Io,t.grenadeCooldown=0,t.nadeHold=!1,t.nadeHoldT=0,t.nadeRegen=0,this.nadePreviewOn=!1,this.setNadePreview(!1),t.shake=0,t.bobAmt=0,t.chuting=!1,t.sprinting=!1,t.gap=9,t.recoilKick=0,t.lookDX=0,t.lookDY=0,t.startle=0,t.recoilDebtPitch=0,t.recoilDebtYaw=0,t.spotCooldown=0,t.crouch=!1,t.crouchAmt=0,this.player.rig&&Zi(this.player.rig,"rifle");for(const e of this.units)e.isPlayer||Zc(e,this.aiCtx);this.aiCtx.time=0,this.engine.input.reset()}startGame(){this.sfx.init(),this.sfx.ui(),this.resetMatch(),this.state="playing",this.paused=!1,this.timeScale=1,this.engine.input.reset(),this.hud.syncPhase(),this.hud.showToast("抢下 A～D 四座据点，把红队 250 票打空！G 按住瞄准手雷落点",3.4),this.engine.requestLock()}restart(){this.sfx.init(),this.sfx.ui(),this.resetMatch(),this.state="playing",this.paused=!1,this.timeScale=1,this.engine.input.reset(),this.hud.syncPhase(),this.hud.showToast("新一局开始！A～D 四座据点重新洗牌",2.6),this.engine.requestLock()}backToMenu(){this.sfx.ui(),this.resetMatch(),this.state="menu",this.paused=!1,this.engine.exitLock(),this.hud.syncPhase()}pause(){this.state!=="playing"||this.paused||(this.paused=!0,this.engine.input.reset(),this.hud.syncPhase(),this.engine.exitLock())}resume(){this.paused&&(this.sfx.init(),this.sfx.ui(),this.paused=!1,this.engine.input.reset(),this.engine.requestLock(),this.hud.syncPhase())}canDeployAt(t){if(this.pointOwner[t]===_t)return!0;let e=!1;for(let n=0;n<At.length;n++)this.pointOwner[n]===_t&&(e=!0);return!e&&t===0}selectDeploy(t){if(this.state==="deploy"){if(!this.canDeployAt(t)){this.hud.showToast("只能空降到我方已占据点",1.6);return}this.deploySelection=t,this.sfx.ui()}}confirmDeploy(){if(this.state!=="deploy")return;const t=this.deploySelection;if(t<0||!this.canDeployAt(t))return;const e=At[t],n=this.player,i=this.playerState,r=this.findSpawn(e.x,e.z,4.2,e.y,1.6);n.pos.copy(r),n.pos.y=r.y+24,n.vel.set(0,0,0),n.alive=!0,n.health=100,n.spawnProtect=4.8,n.grounded=!1,n.isChuting=!0,n.startle=0,n.recoil=0,n.moveAmt=0,n.crouched=!1,i.crouch=!1,i.crouchAmt=0;const o=-r.x,a=-r.z,l=Math.hypot(o,a)||1;i.yaw=Math.atan2(-o/l,-a/l),i.pitch=-.1,i.chuting=!0,i.sprinting=!1,i.ads=!1,i.adsAmt=0,i.reloading=!1,i.switchT=0,i.nadeHold=!1,i.nadeHoldT=0,i.ammo.rifle=Xe.rifle.magSize,i.ammo.pistol=Xe.pistol.magSize,i.grenades=Io,i.grenadeCooldown=0,i.shake=0,i.bobAmt=0;const c=this.acquireRig(_t);Zi(c,i.weapon),c.chute.visible=!0,c.root.position.copy(n.pos),c.root.rotation.y=n.yaw,c.root.scale.set(1,1,1),c.root.visible=!0,n.rig=c,this.state="playing",this.paused=!1,this.timeScale=1,this.sfx.init(),this.sfx.deploy(),this.hud.showToast(`空降部署 → ${e.id} ${e.desc}`,2.4),this.hud.syncPhase(),this.engine.requestLock()}projectPoint(t,e,n,i){return sn.set(t,e,n).project(this.engine.camera),i.x=(sn.x+1)/2,i.y=(1-sn.y)/2,i.z=sn.z,i}frame(t,e){const n=this.engine.input,i=t*this.timeScale;if(this.noteFrame(t),this.handleGlobalKeys(),this.world.setCloudsHidden(this.state==="deploy"),this.state!=="playing"&&this.nadePreviewOn&&this.setNadePreview(!1),this.state==="menu"){n.captureMouse=!1,this.orbitCamera(e,.055,205,86,52),this.engine.updateShadow(Fo),this.world.update(e),this.updateWorldVisuals(e),this.vmRoot.visible=!1,n.endFrame(),this.hud.update(t);return}if(this.state==="result"){n.captureMouse=!1,this.orbitCamera(e,.07,214,92,50),this.engine.updateShadow(Fo),this.world.update(e),this.updateWorldVisuals(e),this.updateCorpses(i),this.effects.update(i),this.vmRoot.visible=!1;for(const r of this.units)r.alive&&r.rig&&this.syncRigAlive(r,0,e);n.endFrame(),this.hud.update(t);return}if(this.paused){n.captureMouse=!1,n.endFrame(),this.hud.update(t);return}if(this.state==="playing"&&n.pressed("Escape")){this.pause(),n.endFrame(),this.hud.update(t);return}n.captureMouse=this.state==="playing"&&this.engine.aimReady,this.state==="dead"?(this.deathTimer+=t,this.updateSim(i,e),this.updateDeathCamera(t),this.vmRoot.visible=!1,this.deathTimer>=Tg&&this.enterDeploy()):this.state==="deploy"?(this.updateSim(i,e),this.updateDeployCamera(),this.vmRoot.visible=!1):(this.handlePlayerInput(t,i),this.updateSim(i,e),this.updatePlayerCamera(t)),this.world.update(e),this.updateWorldVisuals(e),n.endFrame(),this.hud.update(t)}handleGlobalKeys(){const t=this.engine.input;if(t.pressed("KeyM")){const n=this.sfx.toggleMute();this.hud.showToast(n?"已静音（按 M 恢复）":"声音已开启",1.4),this.hud.syncPhase()}(this.state==="playing"||this.state==="dead"||this.state==="deploy")&&t.isDown("Tab")?this.boardOpen||(this.boardOpen=!0,this.hud.boardVisible(!0)):this.boardOpen&&(this.boardOpen=!1,this.hud.boardVisible(!1))}setFov(t){const e=this.engine.camera;Math.abs(e.fov-t)>.02&&(e.fov=t,e.updateProjectionMatrix())}setFog(t,e){const n=this.engine.scene.fog;n&&(n.near!==t||n.far!==e)&&(n.near=t,n.far=e)}orbitCamera(t,e,n,i,r){const o=this.engine.camera;this.setFov(r),this.setFog(160,520),o.position.set(Math.cos(t*e)*n,i,Math.sin(t*e)*n),o.lookAt(0,2,-4)}updatePlayerCamera(t){const e=this.playerState,n=this.player,i=this.engine.camera,r=e.chuting?"tps":e.view,o=Xe[e.weapon];this.setFov(pe(zh,o.adsFov+(r==="tps"?10:0),e.adsAmt)),this.setFog(130,420);const a=e.shake,l=Math.cos(e.yaw),c=-Math.sin(e.yaw),h=1-e.adsAmt*.7,u=Math.sin(e.bobPhase*2)*.036*e.bobAmt*h,d=Math.cos(e.bobPhase)*.028*e.bobAmt*h,f=n.pos.y+Es-.52*e.crouchAmt;if(r==="fps")this.tpsCamDist=99,this.tpsSelfHidden=!1,this.aimPointValid=!1,i.position.set(n.pos.x+l*d+(Math.random()-.5)*a*.14,f+u+(Math.random()-.5)*a*.14,n.pos.z+c*d+(Math.random()-.5)*a*.14),i.rotation.set(e.pitch+(Math.random()-.5)*a*.035,e.yaw+(Math.random()-.5)*a*.035,0,"YXZ");else{const g=Math.cos(e.pitch),_=Math.sin(e.pitch),m=-Math.sin(e.yaw)*g,p=_,v=-Math.cos(e.yaw)*g,y=sn.set(n.pos.x,n.pos.y+1.25-.4*e.crouchAmt+u*.6,n.pos.z),x=Uo.set(y.x-m*4.2+l*.85,y.y-p*4.2+.45,y.z-v*4.2+c*.85),D=No.subVectors(x,y),E=D.length();let T=x.x,P=x.y,S=x.z,M=E;if(E>.001){D.multiplyScalar(1/E);const H=this.world.raycast(y,D,E+.2),R=H?Math.max(.55,H.t-.3):E;M=R,T=y.x+D.x*R,P=y.y+D.y*R,S=y.z+D.z*R}const L=this.world.ground(T,S)+.32;P<L&&(P=L),i.position.set(T+(Math.random()-.5)*a*.12,P+(Math.random()-.5)*a*.12,S+(Math.random()-.5)*a*.12),i.rotation.set(e.pitch+(Math.random()-.5)*a*.028,e.yaw+(Math.random()-.5)*a*.028,0,"YXZ"),this.tpsCamDist=M,this.tpsSelfHidden=M<Wg,n.rig&&!e.chuting&&(n.rig.root.visible=!this.tpsSelfHidden)}this.vmRoot.visible=r==="fps"&&n.alive,r==="fps"&&this.updateViewmodel(t),this.engine.updateShadow(n.pos)}updateViewmodel(t){const e=this.playerState;this.vm.rifle.visible=e.weapon==="rifle",this.vm.pistol.visible=e.weapon==="pistol";const n=e.adsAmt,i=n>.5;for(const p of this.vm.adsHidden)p.visible=!i;const r=e.weapon==="rifle"?-.113:-.102,o=e.weapon==="rifle"?-.66:-.52;let a=pe(.26,0,n),l=pe(-.25,r,n),c=pe(-.56,o,n);const h=e.bobAmt*(1-n*.8);a+=Math.cos(e.bobPhase)*.014*h,l+=Math.abs(Math.sin(e.bobPhase))*.012*h-Math.sin(e.bobPhase*2)*.006*h,e.sprinting&&(a-=.03,l-=.05),c+=e.recoilKick*.07;const u=e.reloading?Math.sin(Ye(1-e.reloadT/e.reloadTotal)*Math.PI):0,d=Ye(e.switchT/.38);l-=u*.15+d*.22,this.vmRoot.position.set(a,l,c);const f=1-n*.65;e.swayX=Nn(e.swayX,ee(-e.lookDX*6e-4,-.05,.05)*f,t*.4),e.swayY=Nn(e.swayY,ee(-e.lookDY*6e-4,-.05,.05)*f,t*.4),this.vmRoot.rotation.set(-e.recoilKick*.075+u*.55+d*.5+(e.sprinting?-.2:0)+ee(e.pitch,-.7,.7)*.1,pe(.045,0,n)+(e.sprinting?.32:0)+e.swayX,u*.35+e.swayX*.6);const g=Xe[e.weapon],_=this.vm.flashes[e.weapon],m=e.weapon==="rifle"?"pistol":"rifle";if(this.vm.flashes[m].visible=!1,this.player.flashTimer>0){_.visible=!0,_.rotation.z=Math.random()*6.28,_.scale.setScalar((g.id==="rifle"?1:.72)*Ut(.8,1.25));const p=this.vm.flashMats[e.weapon==="rifle"?0:1];p&&(p.opacity=.95)}else _.visible=!1}updateDeathCamera(t){const e=this.engine.camera;this.setFov(60),this.setFog(130,420);const n=this.deathCorpse,i=n?n.pos:this.player.pos,r=this.killerId>=0?this.units[this.killerId]:null;let o=!1;if(r&&r!==this.player&&r.alive){const a=r.pos.x-i.x,l=r.pos.z-i.z,c=Math.hypot(a,l)||1,h=a/c,u=l/c;this.deathOrbit+=t*.16;for(const d of[1,-1]){let f=-u*d,g=h*d;f*i.x+g*i.z<0&&(f=-f,g=-g);const _=4.7+Math.sin(this.deathOrbit)*.45,m=i.x+f*_-h*1.9,p=i.z+g*_-u*1.9;if(!Ze(m,p,1))continue;const v=this.world.ground(m,p)+1.35,y=Math.max(i.y+2.35,v);if(this.world.isBlocked(m,p,.35,y-.6))continue;e.position.set(m,y,p);const x=Math.min(c,10)*.36;e.lookAt(i.x+h*x,i.y+.85,i.z+u*x),o=!0;break}}if(!o){this.deathOrbit+=t*.34;const a=i.x+Math.cos(this.deathOrbit)*5.4,l=i.z+Math.sin(this.deathOrbit)*5.4,c=Math.max(i.y+2.8,this.world.ground(a,l)+1.4);e.position.set(a,c,l),e.lookAt(i.x,i.y+.9,i.z)}this.engine.updateShadow(sn.set(i.x,0,i.z))}updateDeployCamera(){const t=this.engine.camera;this.setFov(56),this.setFog(620,1300),t.position.set(0,338,98),t.lookAt(0,0,-4),this.engine.updateShadow(Fo)}getLookDir(t){const e=this.playerState,n=Math.cos(e.pitch);return t.set(-Math.sin(e.yaw)*n,Math.sin(e.pitch),-Math.cos(e.yaw)*n)}applySpread(t,e){if(e<=0)return t;const n=zo.set(0,1,0).cross(t);n.lengthSq()<1e-6&&n.set(1,0,0),n.normalize();const i=new C().copy(t).cross(n).normalize(),r=Math.random()*Math.PI*2,o=(Math.random()+Math.random())*.5*e;return t.addScaledVector(n,Math.cos(r)*o).addScaledVector(i,Math.sin(r)*o).normalize()}handlePlayerInput(t,e){const n=this.engine.input,i=this.playerState,r=this.player;if(!r.alive||!this.engine.aimReady)return;if(i.cooldown.rifle=Math.max(0,i.cooldown.rifle-e),i.cooldown.pistol=Math.max(0,i.cooldown.pistol-e),i.grenadeCooldown=Math.max(0,i.grenadeCooldown-e),i.spotCooldown=Math.max(0,i.spotCooldown-e),i.recoilKick=Math.max(0,i.recoilKick-t*9),i.recoilDebtPitch>8e-5){const P=Math.min(i.recoilDebtPitch,i.recoilDebtPitch*(1-Math.exp(-t*7.5))+18e-5);i.pitch=ee(i.pitch-P,-1.45,1.42),i.recoilDebtPitch-=P}else i.recoilDebtPitch=0;if(Math.abs(i.recoilDebtYaw)>8e-5){const P=i.recoilDebtYaw*(1-Math.exp(-t*6.5));i.yaw+=P,i.recoilDebtYaw-=P}else i.recoilDebtYaw=0;i.switchT>0&&(i.switchT=Math.max(0,i.switchT-e)),i.reloading&&(i.reloadT-=e,i.reloadT<=0&&(i.reloading=!1,i.ammo[i.reloadWeapon]=Xe[i.reloadWeapon].magSize)),r.spawnProtect=Math.max(0,r.spawnProtect-e),r.health<100&&this.time-r.lastDamageTime>Mc&&(r.health=Math.min(100,r.health+Ng*e));const o=n.dx,a=n.dy;i.lookDX=o,i.lookDY=a;const l=.0021*(i.ads?.58:1);i.yaw-=o*l,i.pitch=ee(i.pitch-a*l,-1.45,1.42),n.pressed("KeyV")&&(i.view=i.view==="fps"?"tps":"fps",this.sfx.click(),this.hud.showToast(i.view==="fps"?"第一人称 FPS":"第三人称 TPS · 右肩视角",1.2)),n.pressed("Digit1")&&this.switchWeapon("rifle"),n.pressed("Digit2")&&this.switchWeapon("pistol"),n.pressed("KeyR")&&this.startReload(),n.pressed("KeyC")&&!i.chuting&&(i.crouch=!i.crouch,this.sfx.click());const c=(n.isDown("KeyW")?1:0)-(n.isDown("KeyS")?1:0),h=(n.isDown("KeyD")?1:0)-(n.isDown("KeyA")?1:0),u=-Math.sin(i.yaw),d=-Math.cos(i.yaw),f=Math.cos(i.yaw),g=-Math.sin(i.yaw),_=u*c+f*h,m=d*c+g*h,p=n.isDown("ShiftLeft")||n.isDown("ShiftRight");if(i.chuting){r.vel.x=Nn(r.vel.x,_*6,22*e),r.vel.z=Nn(r.vel.z,m*6,22*e),r.pos.x+=r.vel.x*e,r.pos.z+=r.vel.z*e,this.world.resolveCircle(r.pos,r.vel,xc);const S=Ur(r.pos.x,r.pos.z,1.2);S.moved&&(r.pos.x=S.x,r.pos.z=S.z),r.pos.y-=5.4*e;const M=this.world.support(r.pos.x,r.pos.z,r.pos.y);r.pos.y<=M&&(r.pos.y=M,r.vel.set(0,0,0),i.chuting=!1,r.isChuting=!1,r.grounded=!0,r.spawnProtect=1.5,this.sfx.land(),r.rig&&(r.rig.chute.visible=!1),this.effects.spawnBurst(sn.set(r.pos.x,M+.15,r.pos.z),15127456,9,3.4,.15,.5,10)),i.sprinting=!1,i.ads=!1,i.adsAmt=Nn(i.adsAmt,0,e*8)}else{const P=p&&c>0&&!i.ads&&!i.reloading&&i.switchT<=0;P&&i.crouch&&(i.crouch=!1);const S=P;i.sprinting=S;let M=i.ads?Dg:S?Lg:Pg;i.crouch&&(M*=i.ads?.72:.52);const L=n.pressed("Space");L&&i.crouch&&(i.crouch=!1);const H=$h(r.pos,r.vel,_,m,M,L,e,xc,this.world,r.grounded);r.grounded=H.grounded,r.inWater=H.inWater;const R=n.adsDown&&!S&&!i.reloading&&i.switchT<=0;i.ads=R,i.adsAmt=Nn(i.adsAmt,i.ads?1:0,e*(i.ads?5:7))}i.crouchAmt=Nn(i.crouchAmt,i.crouch&&!i.chuting?1:0,e*8),r.crouched=i.crouch&&!i.chuting,r.yaw=i.yaw+Math.PI;const v=Xe[i.weapon],y=v.auto?n.fireDown:n.firePressed;!i.chuting&&y&&!i.reloading&&i.switchT<=0&&i.cooldown[i.weapon]<=0&&(i.ammo[i.weapon]>0?this.playerFire(v):this.startReload()),i.grenades<Io?(i.nadeRegen+=e,i.nadeRegen>=Y_&&(i.nadeRegen=0,i.grenades++,this.hud.showToast("手雷补给 +1",1.2))):i.nadeRegen=0;const x=!i.chuting&&i.grenades>0&&i.grenadeCooldown<=0&&!i.reloading&&i.switchT<=0;if(n.pressed("KeyG")&&x&&!i.nadeHold&&(i.nadeHold=!0,i.nadeHoldT=0,i.ads=!1),i.nadeHold)if(!x)i.nadeHold=!1,this.setNadePreview(!1);else{i.nadeHoldT+=e;const P=this.getLookDir(No);this.updateNadePreview(P,i.nadeHoldT),(!n.isDown("KeyG")||i.nadeHoldT>=2.4)&&(this.throwPlayerGrenade(P,i.nadeHoldT),i.nadeHold=!1,this.setNadePreview(!1))}n.pressed("KeyQ")&&!i.chuting&&i.spotCooldown<=0&&this.doSpot(),i.shake=Math.max(0,i.shake-t*(1.2+i.shake*2.4)),i.startle=Math.max(0,i.startle-t*2.4);const D=Math.hypot(r.vel.x,r.vel.z);i.bobAmt=Nn(i.bobAmt,i.chuting?0:Ye(D/5.2),e*8),i.bobPhase+=e*(3+D*1.45)*(r.grounded?1:.25);const E=i.adsAmt,T=(pe(v.spreadHip,v.spreadAds,E)+D*pe(.006,.0025,E)+(r.grounded?0:pe(.035,.02,E))+(i.sprinting?.012:0))*(i.crouch?.62:1);i.gap=3+T*330,r.aimPitch=ee(i.pitch*.6,-.5,.5)}nadeParams(t){const e=Ye(t/1.3);return{speed:pe(12.6,18,e),lift:pe(5.6,6.8,e)}}nadeOrigin(t){const e=this.playerState,n=this.player;return new C(n.pos.x,n.pos.y+Es-.52*e.crouchAmt-.08,n.pos.z).addScaledVector(t,.5)}simulateNade(t,e,n,i){const{speed:r,lift:o}=this.nadeParams(n),a=t.clone(),l=new C(e.x*r,e.y*r+o,e.z*r),c=.055;let h=!1;for(let u=0;u<128;u++){l.y-=20*c;const d=a.x+l.x*c,f=a.y+l.y*c,g=a.z+l.z*c,_=Uo.set(d-a.x,f-a.y,g-a.z),m=_.length();let p=-1;if(!Ze(d,g,.4)){const y=Ur(d,g,.8),x=De(y.x,y.z);return{land:new C(y.x,x,y.z),blocked:h}}const v=De(d,g);if(f<=v+.18)return i&&i.push(new C(d,v+.18,g)),{land:new C(d,v,g),blocked:h};if(m>1e-4){_.multiplyScalar(1/m);const y=this.world.raycast(a,_,m);if(y){p=y.t,h=!0;const x=a.x+_.x*p,D=a.y+_.y*p,E=a.z+_.z*p;return{land:new C(x,Math.max(De(x,E),D-.1),E),blocked:h}}}a.set(d,f,g),i&&u%3===0&&i.push(a.clone())}return{land:new C(a.x,De(a.x,a.z),a.z),blocked:h}}updateNadePreview(t,e){const n=this.nadeOrigin(t),i=[],r=this.simulateNade(n,t,e,i);this.nadePreviewOn=!0,this.nadeLandPos.copy(r.land),this.nadeLandValid=!0;for(let c=0;c<this.nadeDots.length;c++){const h=this.nadeDots[c],u=i[c];u?(h.visible=!0,h.position.copy(u)):h.visible=!1}let o=!1;const a=this.player;Math.hypot(a.pos.x-r.land.x,a.pos.z-r.land.z)<4.2&&(o=!0);for(const c of this.units){if(!c.alive||c===a)continue;const h=Math.hypot(c.pos.x-r.land.x,c.pos.z-r.land.z);h<4.4+(c.team===_t?1.4:0)&&(c.team===_t||h<4.2)&&(o=!0)}this.nadeRing.material.color.setHex(o?16731469:6094730),this.nadeRing.visible=!0,this.nadeRing.position.set(r.land.x,r.land.y+.12,r.land.z);const l=1+Math.sin(this.time*9)*.06;this.nadeRing.scale.setScalar(l)}setNadePreview(t){t||(this.nadePreviewOn=!1);for(const e of this.nadeDots)e.visible=!1;this.nadeRing.visible=!1,this.nadeLandValid=!1;for(const e of this.nadeWarnRings)e.visible=!1;this.nadeTickT=0}throwPlayerGrenade(t,e){const n=this.playerState,i=this.player;if(n.grenades<=0||n.grenadeCooldown>0)return;const r=this.nadeOrigin(t),{speed:o,lift:a}=this.nadeParams(e);this.grenades.lob(r,t.x*o,t.y*o+a,t.z*o,_t,!0,i.id)&&(n.grenades--,n.grenadeCooldown=.9,i.recoil=.7,this.sfx.throwWhoosh())}grenadeMarkers(){const t=[];for(const e of this.grenades.pool)e.active&&t.push({x:e.pos.x,z:e.pos.z,team:e.team,fuse:e.fuse,ownerIsPlayer:e.ownerIsPlayer});return t}aiThrowGrenade(t,e,n){if(t.team===It&&Math.random()<0)return!1;const i=e-t.pos.x,r=n-t.pos.z,o=Math.hypot(i,r);if(o<4||o>30)return!1;const a=t.pos.x+i/o*.45,l=t.pos.z+r/o*.45,c=t.pos.y+1.55,h=1.65,u=De(e,n)+.25;let d=ee(o/13.5,.55,1.28);for(let f=0;f<3;f++){const g=i/d,_=r/d,m=(u-c+.5*20*d*d)/d;if(m>16){d=Math.min(1.3,d+.15);continue}return this.grenades.lob(sn.set(a,c,l),g,m,_,t.team,!1,t.id,h)?(t.ai.grenades=Math.max(0,(t.ai.grenades??0)-1),t.ai.grenadeCooldown=Ut(14,22),t.ai.nadeThrowT=.55,t.recoil=.7,this.engine.camera.position.distanceTo(t.pos)<30&&this.sfx.throwWhoosh(),!0):!1}return!1}switchWeapon(t){const e=this.playerState;e.weapon===t||e.switchT>0||e.chuting||(e.weapon=t,e.reloading=!1,e.switchT=.38,e.ads=!1,e.adsAmt=Math.min(e.adsAmt,.3),this.player.rig&&Zi(this.player.rig,t),this.sfx.click())}startReload(){const t=this.playerState,e=Xe[t.weapon];t.reloading||t.chuting||t.switchT>0||t.ammo[t.weapon]>=e.magSize||(t.reloading=!0,t.reloadWeapon=t.weapon,t.reloadTotal=e.reloadTime,t.reloadT=e.reloadTime,t.ads=!1,this.sfx.reload(e.reloadTime))}playerFire(t){const e=this.playerState,n=this.player;e.ammo[t.id]--,e.cooldown[t.id]=t.fireInterval,n.lastShotTime=this.time,n.recoil=1,n.flashTimer=.05,e.startle=Math.max(e.startle,.12),e.recoilKick=1,e.shake=Math.min(1,e.shake+(t.id==="pistol"?.14:.07)),this.sfx.shoot(t.sfx);const i=sn.set(n.pos.x,n.pos.y+Es-.52*e.crouchAmt,n.pos.z),r=i.clone(),o=this.getLookDir(new C),a=Math.hypot(n.vel.x,n.vel.z),l=e.adsAmt,c=(pe(t.spreadHip,t.spreadAds,l)+a*pe(.006,.0025,l)+(n.grounded?0:pe(.035,.02,l))+(e.sprinting?.012:0))*(e.crouch?.62:1);let h;e.view==="tps"?(this.computeAimPointTPS(this.aimPoint),this.aimPointValid=!0,h=new C().subVectors(this.aimPoint,r),h.lengthSq()<1e-4&&h.copy(o),h.normalize()):(h=o.clone(),this.aimPointValid=!1);const u=this.applySpread(h,c),d=new C,f=Math.cos(e.yaw),g=-Math.sin(e.yaw);e.view==="tps"&&n.rig?(n.rig.root.updateMatrixWorld(!0),n.rig.muzzle.getWorldPosition(d)):d.set(i.x+f*.22+u.x*.75,i.y-.16+u.y*.75,i.z+g*.22+u.z*.75),this.fireHitscan(n,r,u,t.damage,t.headMult,t.range,t.tracerColor,t.tracerSpeed,!0,d,{start:t.falloffStart,end:t.falloffEnd,min:t.falloffMin});const _=pe(1.2,.45,l)*(e.crouch?.85:1),m=t.recoil*_*Ut(.75,1.2),p=Ut(-1,1)*t.recoil*.35*_;e.pitch=ee(e.pitch+m,-1.45,1.42),e.yaw+=p,e.recoilDebtPitch=Math.min(.14,e.recoilDebtPitch+m*wc),e.recoilDebtYaw=ee(e.recoilDebtYaw+p*wc*.7,-.1,.1);for(const v of this.units){if(!v.ai||!v.alive||v.team===n.team)continue;Math.hypot(v.pos.x-n.pos.x,v.pos.z-n.pos.z)<26&&Math.random()<.55&&$c(v,n.id,.5,1.8)}}computeAimPointTPS(t,e=10){const n=this.playerState,i=this.player,r=this.getLookDir(zo),o=this.engine.camera.position,a=Xe[n.weapon].range+e,l=this.world.raycast(o,r,a),c=l?l.t:a,h=this.raycastSoldiers(o,r,c,i.team),u=h?h.t:c;t.copy(o).addScaledVector(r,u)}doSpot(){const t=this.playerState,e=this.player;t.spotCooldown=Og;const n=this.getLookDir(new C);let i,r;t.view==="tps"?(i=this.engine.camera.position.clone(),r=yc+10):(i=new C(e.pos.x,e.pos.y+Es-.52*t.crouchAmt,e.pos.z),r=yc);const o=this.world.raycast(i,n,r),a=o?o.t:r,l=this.raycastSoldiers(i,n,a,e.team);if(!l){this.sfx.click(),this.hud.showToast("准星没瞄到敌方士兵（Q 标点）",1.1);return}const c=l.unit;c.spotT=Fg,this.sfx.spot(),this.addScore(Vg,`标记敌人 ${c.name}`,"spot"),this.hud.showToast(`已标记 ${c.name} · 6 秒全军可见`,1.7),this.hud.feed(`<span class="blue">你</span> 标记了 <span class="red">${c.name}</span>`)}addScore(t,e,n){this.score+=t,this.hud.scorePop(`+${t}`,e,n)}raycastSoldiers(t,e,n,i){let r=null,o=n;for(const a of this.units){if(!a.alive||a.team===i)continue;const l=a.pos.y+(a.crouched?1.12:1.66),c=K_(t,e,a.pos.x,l,a.pos.z,.33);c!==null&&c<o&&(o=c,r={unit:a,t:c,head:!0});const h=a.pos.y+(a.crouched?1.05:1.58),u=J_(t,e,a.pos.x,a.pos.z,.4,a.pos.y+.25,h);u!==null&&u<o&&(o=u,r={unit:a,t:u,head:!1})}return r}fireHitscan(t,e,n,i,r,o,a,l,c,h,u){const d=this.world.raycast(e,n,o),f=d?d.t:o,g=this.raycastSoldiers(e,n,f,t.team);let _;if(g){_=new C().copy(e).addScaledVector(n,g.t);let p=i*(g.head?r:1);if(u){const v=Ye((g.t-u.start)/(u.end-u.start));p*=pe(1,u.min,v)}this.effects.spawnBurst(_,g.head?16765503:16777215,3,4.2,.075,.32,10),c&&(this.hud.hitMarker(g.head),this.sfx.hit(g.head)),this.damageUnit(g.unit,p,t,{headshot:g.head,dir:n,impulse:6.4})}else d?(_=new C().copy(e).addScaledVector(n,d.t),Math.random()<.7&&this.effects.spawnBurst(_,14209213,2,2.6,.07,.28,9)):_=new C().copy(e).addScaledVector(n,o);const m=h??e;this.effects.spawnTracer(m,_,a,l,c?.085:.07)}panOf(t){const e=this.engine.camera,n=e.matrixWorld.elements,i=t.x-e.position.x,r=t.z-e.position.z,o=Math.hypot(i,r)||1;return ee((i*n[0]+r*n[8])/o,-.9,.9)}aiShoot(t,e,n){const i=t.team===_t?16769658:m_,r=new C().copy(e).addScaledVector(n,.55);t.rig&&(t.rig.root.updateMatrixWorld(!0),t.rig.muzzle.getWorldPosition(r)),this.fireHitscan(t,e,n,12,1.8,78,i,290,!1,r);const a=this.engine.camera.position.distanceTo(e);a<78&&Math.random()<.8&&this.sfx.shoot("ai",a,this.panOf(e)*.85)}damageUnit(t,e,n,i){if(!(!t.alive||this.state==="result"||this.state==="menu")&&!(t.spawnProtect>0)&&!(t.isPlayer&&this.godMode)){if(t.health-=e,t.lastDamageTime=this.time,t.startle=1,t.ai&&n&&n!==t&&n.alive&&n.team!==t.team&&this.state==="playing"&&($c(t,n.id),t.ai.hurtBy=n.id,t.ai.hurtByT=12),t.isPlayer){this.playerState.shake=Math.min(1.3,this.playerState.shake+.28),this.hud.damageFlash(),this.sfx.hurt();let r=0,o=0;if(n&&n!==t?(r=n.pos.x-t.pos.x,o=n.pos.z-t.pos.z):i.dir&&(r=-i.dir.x,o=-i.dir.z),Math.abs(r)+Math.abs(o)>1e-4){const a=this.playerState.yaw,l=-Math.sin(a),c=-Math.cos(a),h=Math.cos(a),u=-Math.sin(a),d=Math.atan2(r*h+o*u,r*l+o*c);this.dmgArcAngle=d,this.dmgArcT=1.05,this.hud.damageDir(d)}}t.health<=0&&this.killUnit(t,n,i)}}killUnit(t,e,n){if(!t.alive)return;t.alive=!1,t.health=0,t.deaths++,t.isChuting=!1,t.crouched=!1,t.spotT=0,t.bubbleT=0,e&&e!==t&&e.kills++,this.tickets[t.team]=Math.max(0,this.tickets[t.team]-Eg);const i=e&&e.team===It?"red":"blue",r=t.team===_t?"blue":"red";if(e&&e.isPlayer&&!t.isPlayer?(this.hud.killPopup(n.headshot?`爆头击倒 ${t.name}！`:`击倒 ${t.name}`,n.headshot),this.hud.feed(`<span class="blue">你</span> ${n.headshot?"爆头击倒":"击倒"} <span class="red">${t.name}</span>`),this.sfx.helmetDing(0,0,n.headshot),this.addScore(Bg,"击倒敌人","kill"),n.headshot&&this.addScore(kg,"爆头奖励","head")):t.isPlayer?(this.lastKiller=e?e===t?"自己的手雷":e.name:"战场流弹",this.killerId=e&&e!==t?e.id:-1,this.hud.feed(`<span class="${i}">${this.lastKiller}</span> 击倒 <span class="blue">你</span>`)):e&&Math.random()<.4&&this.hud.feed(`<span class="${i}">${e.name}</span> 击倒 <span class="${r}">${t.name}</span>`),t.rig){const o=t.rig;t.rig=null,o.root.scale.set(1,1,1);const a=n.cause==="explode",l=n.launch??(a?bc:n.headshot?Gg:1),c=n.dir?sn.copy(n.dir).setY(0):sn.set(0,0,0);c.lengthSq()>1e-6?c.normalize():c.set(Math.sin(t.yaw),0,Math.cos(t.yaw)).multiplyScalar(-1);const h=(n.impulse??6.4)*l,u=Math.min(16,h*.68),d=Math.min(23,h*.6+2.8),f=new C(c.x*u,d,c.z*u),g=1+(l-1)*.75,_=new C(Ut(-5.5,5.5)*g,Ut(-3.5,3.5)*g,Ut(-5.5,5.5)*g),m=P_(this.engine.scene,o,t.pos,t.yaw,f,_,t.id);for(this.lastLaunch={mode:a?"explode":n.headshot?"head":"gun",launch:l,vy:Math.round(d*10)/10,name:t.name},this.corpses.push(m);this.corpses.length>Rg;){const p=this.corpses.shift();Do(p),this.releaseRig(p.rig),this.deathCorpse===p&&(this.deathCorpse=null)}t.isPlayer&&(this.deathCorpse=m)}t.isPlayer?(this.deathTimer=0,this.deathOrbit=Math.random()*Math.PI*2,this.deathCorpse=this.corpses.find(o=>o.ownerId===t.id)??null,this.state="dead",this.timeScale=Ag,this.playerState.chuting=!1,this.playerState.sprinting=!1,this.playerState.crouch=!1,this.playerState.crouchAmt=0,this.tpsSelfHidden=!1,this.engine.input.reset(),this.engine.exitLock(),this.hud.syncPhase()):t.respawnTimer=Cg,this.checkEnd()}explode(t,e,n,i=-1){this.effects.spawnExplosion(t,8.5);const a=this.engine.camera.position.distanceTo(t);this.sfx.explosion(a,this.panOf(t)),this.state==="playing"&&(this.playerState.shake=Math.min(1.5,this.playerState.shake+Ye(1-a/28)*1.15));const l=n?this.player:i>=0?this.units[i]??null:null;for(const c of this.units){if(!c.alive||c.team===e&&!c.isPlayer||c.team===e&&c.isPlayer&&!n)continue;const h=c.pos.x-t.x,u=c.pos.z-t.z,d=c.pos.y+1-t.y,f=Math.hypot(h,d,u);if(f>8.5)continue;let g=150*Math.pow(Ye(1-f/8.5),.9);const _=No.set(c.pos.x,c.pos.y+(c.crouched?.75:1.1),c.pos.z),m=zo.subVectors(_,t),p=m.length();if(p>.4){m.multiplyScalar(1/p);const x=this.world.raycast(t,m,p);x&&x.t<p-.5&&(g*=x.cover==="high"?.45:x.cover==="low"?.72:.3)}if(g<4)continue;const v=new C(h,0,u);v.lengthSq()<1e-4&&v.set(0,0,1),v.normalize();const y=Ye(1-f/8.5);this.damageUnit(c,g,l,{headshot:!1,dir:v,impulse:7.5+10*y,launch:bc,cause:"explode"})}if(this.chainDepth<6){for(const c of this.world.explosives)if(!(!c.alive||Math.hypot(c.x-t.x,c.z-t.z)>8.5+.8)){c.alive=!1,c.mesh.visible=!1,this.chainDepth++,this.effects.spawnBurst(sn.set(c.x,c.y+1,c.z),16757575,10,7,.16,.4,12),this.explode(new C(c.x,c.y+.5,c.z),e,n,i),this.chainDepth--;break}}}updateSim(t,e){if(!(t<=0)){this.time+=t,this.matchTime+=t,this.aiCtx.time=this.time;for(const n of this.units)n.isPlayer||(n.alive?(W_(n,this.aiCtx,t),n.spawnProtect=Math.max(0,n.spawnProtect-t),n.health<100&&this.time-n.lastDamageTime>Mc&&(n.health=Math.min(100,n.health+zg*t))):(n.respawnTimer-=t,n.respawnTimer<=0&&this.state!=="result"&&this.spawnAIUnit(n)));this.dmgArcT=Math.max(0,this.dmgArcT-t),this.grenades.update(t,this.world,(n,i,r,o)=>this.explode(n,i,r,o),n=>{this.engine.camera.position.distanceTo(n)<26&&this.sfx.bounce()}),this.updateGrenadeWarnings(t),this.effects.update(t),this.updateCorpses(t),this.updateConquest(t);for(const n of this.units)n.alive&&n.rig&&this.syncRigAlive(n,t,e);this.updateUnitOverlays(t)}}updateGrenadeWarnings(t){let e=0,n=1/0;const i=this.player.pos.x,r=this.player.pos.z;let o=!1;for(const a of this.grenades.pool){if(!a.active||a.team!==It)continue;const l=Math.hypot(a.pos.x-i,a.pos.z-r);if(l<n&&(n=l,o=a.fuse<.65),e<this.nadeWarnRings.length){const c=this.nadeWarnRings[e++],h=1-Ye(a.fuse/a.fuseMax);c.visible=!0,c.position.set(a.pos.x,De(a.pos.x,a.pos.z)+.12,a.pos.z);const u=.92+Math.sin(this.time*(10+h*16))*.08;c.scale.setScalar(4.4*u),c.material.opacity=.35+h*.5}}for(;e<this.nadeWarnRings.length;e++)this.nadeWarnRings[e].visible=!1;n<14&&this.state==="playing"&&this.player.alive?(this.nadeTickT-=t,this.nadeTickT<=0&&(this.sfx.fuseTick(o),this.nadeTickT=n<6?.11:n<9?.2:.32)):this.nadeTickT=0}updateUnitOverlays(t){let e=0,n=0;for(const i of this.units){i.spotT>0&&(i.spotT=Math.max(0,i.spotT-t));const r=this.prevBubble[i.id]??0;if(i.bubbleT>r+.4&&this.bubbleTotal++,this.prevBubble[i.id]=i.bubbleT,i.bubbleT>0&&(i.bubbleT=Math.max(0,i.bubbleT-t)),i.alive&&!i.isPlayer&&i.bubbleT>0&&i.bubbleText&&e<this.bubblePool.length){const o=this.bubblePool[e++],a=this.bubbleMat(i.bubbleText);o.material=a.mat,o.visible=!0,o.scale.set(a.w,a.h,1),o.position.set(i.pos.x,i.pos.y+2.6+Math.sin(this.time*5+i.id)*.06,i.pos.z)}if(i.alive&&i.spotT>0&&n<this.spotPool.length){const o=this.spotPool[n++];o.visible=!0;const a=Math.abs(Math.sin(this.time*5+i.id))*.12;o.position.set(i.pos.x,i.pos.y+2.98+a,i.pos.z),o.rotation.y=this.time*2.6,o.scale.setScalar(.92+.14*Math.sin(this.time*9))}}for(;e<this.bubblePool.length;e++)this.bubblePool[e].visible=!1;for(;n<this.spotPool.length;n++)this.spotPool[n].visible=!1}updateCorpses(t){for(let e=this.corpses.length-1;e>=0;e--){const n=this.corpses[e];L_(n,t,this.world,(r,o)=>{const a=this.engine.camera.position.distanceTo(r);this.sfx.helmetDing(a,this.panOf(r),o)})&&(Do(n),this.releaseRig(n.rig),this.corpses.splice(e,1),this.deathCorpse===n&&(this.deathCorpse=null))}}spawnAIUnit(t){const e=t.team,n=e===_t?0:At.length-1,i=[];for(let c=0;c<At.length;c++)this.pointOwner[c]===e&&i.push(c);let r;i.length===0||i.includes(n)&&Math.random()<.45?r=n:r=i[Math.floor(Math.random()*i.length)];const o=At[r],a=this.findSpawn(o.x,o.z,4.6,o.y,1.6);t.pos.copy(a),t.vel.set(0,0,0),t.alive=!0,t.health=100,t.spawnProtect=1,t.respawnTimer=0,t.grounded=!0,t.inWater=!1,t.moveAmt=0,t.walkPhase=0,t.recoil=0,t.startle=0,t.flashTimer=0,t.isChuting=!1,t.crouched=!1,t.bubbleText="",t.bubbleT=0,t.spotT=0,t.lastDamageTime=-99,t.yaw=e===_t?Math.PI/2:-Math.PI/2;const l=this.acquireRig(e);Zi(l,"rifle"),l.chute.visible=!1,l.root.position.copy(t.pos),l.root.rotation.y=t.yaw,l.root.scale.set(1,1,1),l.root.visible=!0,t.rig=l,Zc(t,this.aiCtx)}updateConquest(t){for(let e=0;e<At.length;e++){const n=At[e];let i=0,r=0,o=!1;const a=Sn*Sn;for(const g of this.units){if(!g.alive)continue;const _=g.pos.x-n.x,m=g.pos.z-n.z;_*_+m*m>a||Math.abs(g.pos.y-n.y)>2.2||(g.team===_t?(i++,g.isPlayer&&(o=!0)):r++)}const l=i>0&&r>0;let c=null;l||(i>0?c=_t:r>0&&(c=It));const h=g=>.11+.045*Math.min(4,g),u=this.control[e],d=this.pointOwner[e];let f=u;c===_t&&u<1?f=Math.min(1,u+h(i)*t):c===It&&u>-1?f=Math.max(-1,u-h(r)*t):c===null&&!l&&(f=Nn(u,d===_t?1:d===It?-1:0,.055*t)),this.control[e]=f,f>=.999&&d!==_t?(this.pointOwner[e]=_t,this.onPointCaptured(e,_t,o)):f<=-.999&&d!==It&&(this.pointOwner[e]=It,this.onPointCaptured(e,It,o)),this.contested[e]=l,this.capTeam[e]=c,o&&c===_t&&f>u+1e-6&&f<.995&&this.sfx.captureTick(!0)}if(this.bleedTimer+=t,this.bleedTimer>=_c){this.bleedTimer-=_c;let e=0,n=0;for(let i=0;i<At.length;i++)this.pointOwner[i]===_t?e++:this.pointOwner[i]===It&&n++;e>n?this.tickets[It]=Math.max(0,this.tickets[It]-(e-n)):n>e&&(this.tickets[_t]=Math.max(0,this.tickets[_t]-(n-e))),this.checkEnd()}}onPointCaptured(t,e,n){const i=At[t];n&&this.player.captures++,e===_t?(this.sfx.capture(),this.hud.showToast(`蓝队占领了 ${i.id} ${i.desc}！`,2.6),n&&(this.hud.feed(`<span class="blue">你</span> 协助占领了据点 <b>${i.id}</b>`),this.addScore(Hg,"占领据点","capture"))):(this.sfx.captureEnemy(),this.hud.showToast(`红队占领了 ${i.id} ${i.desc}`,2.6))}syncRigAlive(t,e,n){const i=t.rig;if(!i)return;i.root.position.copy(t.pos),i.root.rotation.set(0,t.yaw,0),t.crouched?i.root.scale.set(1.05,.64,1.05):i.root.scale.set(1,1,1);const r=Math.hypot(t.vel.x,t.vel.z);t.moveAmt+=(ee(r/5.2,0,1.3)-t.moveAmt)*Math.min(1,e*9),t.walkPhase+=e*(2.6+r*1.55),t.recoil=Math.max(0,t.recoil-e*8.5),t.startle=Math.max(0,t.startle-e*2.2),t.flashTimer=Math.max(0,t.flashTimer-e),t.animTime+=e,t.isChuting?(i.chute.visible=!0,i.wobble.rotation.z=Math.sin(n*3.2+t.id)*.28,i.wobble.rotation.x=.06,i.wobble.position.y=0,i.legL.rotation.x=Math.sin(n*4.5+t.id)*.45,i.legR.rotation.x=-Math.sin(n*4.5+t.id)*.45,i.armL.rotation.x=-2.5,i.armL.rotation.z=.35,i.armR.rotation.x=-2.5,i.armR.rotation.z=-.35,i.head.rotation.x=-.2,i.head.rotation.z=Math.sin(n*2.6)*.15,i.helmet.rotation.z=Math.sin(n*5)*.12):(i.chute.visible=!1,R_(i,{phase:t.walkPhase,moveAmt:t.moveAmt,time:t.animTime,recoil:t.recoil,startle:t.startle,aimPitch:t.aimPitch})),t.flashTimer>0?(i.flash.visible=!0,i.flash.rotation.z=Math.random()*6.28):i.flash.visible=!1;const o=t.isPlayer&&!t.isChuting&&this.state==="playing"&&(this.playerState.view==="fps"||this.tpsSelfHidden);i.root.visible=!o,t.isPlayer&&(i.chute.visible=t.isChuting)}updateWorldVisuals(t){for(let e=0;e<At.length;e++)this.world.setPointVisual(e,this.control[e],this.capTeam[e],this.contested[e],t)}enterDeploy(){if(this.state!=="dead")return;this.state="deploy",this.timeScale=1,this.playerState.chuting=!1,this.player.isChuting=!1;let t=-1,e=1/0;for(let n=0;n<At.length;n++){if(!this.canDeployAt(n))continue;const i=Math.hypot(At[n].x-this.player.pos.x,At[n].z-this.player.pos.z);i<e&&(e=i,t=n)}this.deploySelection=t,this.hud.syncPhase(),this.sfx.ui()}checkEnd(){if(this.state==="result")return;const t=this.tickets[_t],e=this.tickets[It];if(t>0&&e>0)return;const n=o=>{let a=0;for(let l=0;l<At.length;l++)this.pointOwner[l]===o&&a++;return a};let i;t<=0&&e<=0?i=n(_t)>=n(It)?_t:It:i=t<=0?It:_t;const r=i===_t?It:_t;this.state="result",this.paused=!1,this.timeScale=1,this.playerState.chuting=!1,this.player.isChuting=!1,this.engine.input.reset(),this.engine.exitLock(),this.vmRoot.visible=!1,this.sfx.sting(i===_t),this.hud.showResult({win:i===_t,reason:`${Ar[r]}兵力票归零`,duration:this.matchTime})}debugSnapshot(){const t=this.player,e=this.playerState;e.view==="tps"&&t.alive&&this.state==="playing"&&!this.paused?(this.computeAimPointTPS(this.aimPoint),this.aimPointValid=!0):e.view==="fps"&&(this.aimPointValid=!1);let n=0,i=0,r=0,o=0;for(const a of this.units)a.team===_t?n+=a.deaths:i+=a.deaths,a.ai&&a.alive&&(a.ai.mode==="advance"?r++:o++);return{state:this.state,paused:this.paused,timeScale:Math.round(this.timeScale*100)/100,muted:this.sfx.muted,godMode:this.godMode,blueDeaths:n,redDeaths:i,aiModes:{advancing:r,capturing:o},tickets:[this.tickets[0],this.tickets[1]],control:this.control.map(a=>Math.round(a*1e3)/1e3),pointOwner:this.pointOwner.slice(),contested:this.contested.slice(),matchTime:Math.round(this.matchTime*100)/100,aliveBlue:this.units.filter(a=>a.team===_t&&a.alive).length,aliveRed:this.units.filter(a=>a.team===It&&a.alive).length,totalUnits:this.units.length,corpses:this.corpses.length,rigsInUse:this.units.filter(a=>a.rig).length,freeRigs:[this.freeRigs[0].length,this.freeRigs[1].length],effectsActive:this.effects.activeCount(),grenadesActive:this.grenades.activeCount(),player:{alive:t.alive,health:Math.round(t.health),pos:[Math.round(t.pos.x*100)/100,Math.round(t.pos.y*100)/100,Math.round(t.pos.z*100)/100],yaw:Math.round(t.yaw*100)/100,view:e.view,chuting:e.chuting,weapon:e.weapon,ammo:e.ammo[e.weapon],grenades:e.grenades,kills:t.kills,deaths:t.deaths,captures:t.captures,reloading:e.reloading,grounded:t.grounded,inWater:t.inWater,floor:Math.round(De(t.pos.x,t.pos.z)*100)/100,crouch:e.crouch,crouchAmt:Math.round(e.crouchAmt*100)/100,crouched:t.crouched,eyeY:Math.round((t.pos.y+Es-.52*e.crouchAmt)*100)/100},deploySelection:this.deploySelection,camera:{pos:this.engine.camera.position.toArray().map(a=>Math.round(a*10)/10),fov:Math.round(this.engine.camera.fov*10)/10,dir:this.engine.camera.getWorldDirection(Uo).toArray().map(a=>Math.round(a*100)/100)},pointerLocked:this.engine.pointerLocked,fallbackAim:this.engine.fallbackAim,score:this.score,pitch:Math.round(e.pitch*1e3)/1e3,recoilDebtPitch:Math.round(e.recoilDebtPitch*1e3)/1e3,tpsCamDist:Math.round(this.tpsCamDist*100)/100,tpsSelfHidden:this.tpsSelfHidden,aimPoint:this.aimPointValid?this.aimPoint.toArray().map(a=>Math.round(a*100)/100):null,killerId:this.killerId,lastKiller:this.lastKiller,lastLaunch:this.lastLaunch,bubbleTotal:this.bubbleTotal,bubbleActive:this.units.filter(a=>a.bubbleT>0&&a.bubbleText).length,spotted:this.units.filter(a=>a.spotT>0).map(a=>({id:a.id,name:a.name,t:Math.round(a.spotT*10)/10})),dmgArc:{angle:Math.round(this.dmgArcAngle*100)/100,t:Math.round(this.dmgArcT*100)/100},cloudsVisible:this.world.debugInfo().cloudsVisible,aiConfig:{viewDist:Fh,vertDist:Oh,separation:Cs},playerRigVisible:this.player.rig?this.player.rig.root.visible:!1,aiCrouched:this.units.filter(a=>a.ai&&a.alive&&a.crouched).length,aiCrouchHides:this.aiCtx.stats.crouchHides??0,playerRigScale:this.player.rig?Math.round(this.player.rig.root.scale.y*100)/100:0,nadeHolding:e.nadeHold,nadeHoldT:Math.round(e.nadeHoldT*100)/100,nadeLand:this.nadeLandValid?this.nadeLandPos.toArray().map(a=>Math.round(a*100)/100):null,nadePreviewOn:this.nadePreviewOn,nadeRegen:Math.round(e.nadeRegen*10)/10,grenades:this.grenadeMarkers().map(a=>({x:Math.round(a.x*10)/10,z:Math.round(a.z*10)/10,team:a.team,fuse:Math.round(a.fuse*100)/100})),aiGrenades:this.units.filter(a=>a.ai&&a.alive&&a.team===It).reduce((a,l)=>a+(l.ai.grenades??0),0),aiDodging:this.units.filter(a=>a.ai&&a.alive&&a.ai.nadeDodgeT>0).length,explosivesAlive:this.world.explosives.filter(a=>a.alive).length}}debugWorldInfo(){return this.world.debugInfo()}debugRenderInfo(){const t=this.engine.renderer.info.render;return{calls:t.calls,triangles:t.triangles,geometries:this.engine.renderer.info.memory.geometries,textures:this.engine.renderer.info.memory.textures,fps:this.fpsEstimate}}debugThrowEnemyNadeAt(t,e,n=1.6){const i=this.player,r=i.pos.x+.4,o=i.pos.z,a=i.pos.y+1.5,l=t-r,c=e-o,h=Math.hypot(l,c)||1,u=ee(h/11,.45,1.05),d=De(t,e)+.2,f=l/u,g=c/u,_=(d-a+.5*20*u*u)/u;return this.grenades.lob(new C(r,a,o),f,_,g,It,!1,-1,n)}debugForceAIGrenade(){const t=this.player;let e=null,n=1/0;for(const i of this.units){if(!i.alive||i.team!==It||!i.ai||i.spawnProtect>0)continue;const r=Math.hypot(i.pos.x-t.pos.x,i.pos.z-t.pos.z);r<n&&(n=r,e=i)}return e?this.aiThrowGrenade(e,t.pos.x,t.pos.z):!1}debugUnitInfo(t){const e=this.units[t];return e?{id:e.id,name:e.name,team:e.team,alive:e.alive,health:Math.round(e.health),x:Math.round(e.pos.x*100)/100,y:Math.round(e.pos.y*100)/100,z:Math.round(e.pos.z*100)/100,spotT:Math.round(e.spotT*10)/10,bubbleT:Math.round(e.bubbleT*10)/10,bubbleText:e.bubbleText,enemyId:e.ai?e.ai.enemyId:-1,mode:e.ai?e.ai.mode:"",crouched:e.crouched,coverLow:e.ai?e.ai.coverLow:!1,kills:e.kills,deaths:e.deaths}:null}debugTeleport(t,e,n){const i=this.player;i.pos.set(t,De(t,e),e),i.vel.set(0,0,0),n!==void 0&&(this.playerState.yaw=n)}debugGod(t){this.godMode=t}debugNearestEnemy(){let t=null,e=1/0;const n=this.player;for(const i of this.units){if(!i.alive||i.team!==It)continue;const r=Math.hypot(i.pos.x-n.pos.x,i.pos.z-n.pos.z);r<e&&(e=r,t=i)}return t?{id:t.id,name:t.name,x:t.pos.x,y:t.pos.y,z:t.pos.z,dist:Math.round(e*100)/100,health:Math.round(t.health),spotT:Math.round(t.spotT*10)/10,enemyId:t.ai?t.ai.enemyId:-1,bubbleT:Math.round(t.bubbleT*10)/10}:null}debugWatchers(){return this.units.filter(e=>e.ai&&e.alive&&e.team===It&&e.ai.enemyId===0).map(e=>({id:e.id,name:e.name,x:Math.round(e.pos.x*10)/10,y:Math.round(e.pos.y*100)/100,z:Math.round(e.pos.z*10)/10,dy:Math.round((e.pos.y-this.player.pos.y)*100)/100,dist:Math.round(Math.hypot(e.pos.x-this.player.pos.x,e.pos.z-this.player.pos.z)*10)/10}))}debugAIInfo(){return this.units.filter(t=>t.ai).map(t=>({id:t.id,team:t.team,name:t.name,alive:t.alive,x:Math.round(t.pos.x*10)/10,y:Math.round(t.pos.y*10)/10,z:Math.round(t.pos.z*10)/10,mode:t.ai.mode,cover:t.ai.coverIdx,peeking:t.ai.peekT>0,entry:t.ai.entryNode,target:t.ai.targetPoint,enemy:t.ai.enemyId,kills:t.kills,deaths:t.deaths,health:Math.round(t.health)}))}debugAIStats(){const t=this.units.filter(e=>e.ai);return{stats:{...this.aiCtx.stats},coverMode:t.filter(e=>e.alive&&e.ai.mode==="cover").length,peeking:t.filter(e=>e.alive&&e.ai.mode==="cover"&&e.ai.peekT>0).length,captureMode:t.filter(e=>e.alive&&e.ai.mode==="capture").length,advanceMode:t.filter(e=>e.alive&&e.ai.mode==="advance").length}}debugSetLook(t,e){this.playerState.yaw=t,this.playerState.pitch=e}debugDamagePlayer(t,e){this.player.spawnProtect=0,this.godMode=!1;let n=new C(-1,0,0);if(e){const i=Math.hypot(e[0],e[1])||1;n=new C(-e[0]/i,0,-e[1]/i)}this.damageUnit(this.player,t,null,{headshot:!1,dir:n,impulse:7})}debugKillPlayerBy(t){const e=this.units[t];if(!e||!e.alive||e.team!==It)return!1;this.player.spawnProtect=0,this.godMode=!1;const n=new C(this.player.pos.x-e.pos.x,0,this.player.pos.z-e.pos.z).normalize();return this.damageUnit(this.player,500,e,{headshot:!1,dir:n,impulse:6.4}),!0}debugSetHealth(t){this.player.health=ee(t,1,100),this.player.lastDamageTime=this.time}debugExplodeAt(t,e){const n=De(t,e)+.35,i=this.player.kills;return this.explode(new C(t,n,e),_t,!0),{killed:this.player.kills-i,lastLaunch:this.lastLaunch}}debugExplodeNearestEnemy(){const t=this.player;let e=null,n=1/0;for(const o of this.units){if(!o.alive||o.team!==It||o.spawnProtect>0)continue;const a=Math.hypot(o.pos.x-t.pos.x,o.pos.z-t.pos.z);a<n&&(n=a,e=o)}if(!e)return{killed:0,lastLaunch:this.lastLaunch,name:""};const i=e.name,r=this.player.kills;return this.explode(new C(e.pos.x,e.pos.y+.5,e.pos.z),_t,!0),{killed:this.player.kills-r,lastLaunch:this.lastLaunch,name:i}}debugForceControl(t,e){this.control[t]=ee(e,-1,1)}debugSetTickets(t,e){this.tickets[0]=t,this.tickets[1]=e}debugFps(){return this.fpsEstimate}fpsEstimate=0;fpsFrames=0;fpsTime=0;noteFrame(t){this.fpsFrames++,this.fpsTime+=t,this.fpsTime>=.5&&(this.fpsEstimate=Math.round(this.fpsFrames/this.fpsTime),this.fpsFrames=0,this.fpsTime=0)}}const Q_=document.getElementById("game"),ie=new j_(Q_);window.__wobble={game:ie,start:()=>ie.startGame(),snapshot:()=>ie.debugSnapshot(),teleport:(s,t,e)=>ie.debugTeleport(s,t,e),look:(s,t)=>ie.debugSetLook(s,t),damagePlayer:(s,t)=>ie.debugDamagePlayer(s,t),killPlayerBy:s=>ie.debugKillPlayerBy(s),setHealth:s=>ie.debugSetHealth(s),explodeAt:(s,t)=>ie.debugExplodeAt(s,t),explodeNearest:()=>ie.debugExplodeNearestEnemy(),watchers:()=>ie.debugWatchers(),world:()=>ie.debugWorldInfo(),unit:s=>ie.debugUnitInfo(s),ray:(s,t,e,n,i,r,o)=>{const a=new C(s,t,e),l=new C(n,i,r).normalize(),c=ie.world.raycast(a,l,o);return c?Math.round(c.t*100)/100:null},terrain:(s,t)=>wt(s,t),ground:(s,t)=>De(s,t),bridge:(s,t)=>Is(s,t),streamZ:s=>Me(s),god:s=>ie.debugGod(s),nearestEnemy:()=>ie.debugNearestEnemy(),aiInfo:()=>ie.debugAIInfo(),aiStats:()=>ie.debugAIStats(),forceControl:(s,t)=>ie.debugForceControl(s,t),setTickets:(s,t)=>ie.debugSetTickets(s,t),selectDeploy:s=>ie.selectDeploy(s),confirmDeploy:()=>ie.confirmDeploy(),restart:()=>ie.restart(),pause:()=>ie.pause(),resume:()=>ie.resume(),fps:()=>ie.debugFps(),render:()=>ie.debugRenderInfo(),throwEnemyNadeAt:(s,t,e)=>ie.debugThrowEnemyNadeAt(s,t,e),forceAIGrenade:()=>ie.debugForceAIGrenade(),inBounds:(s,t)=>Ze(s,t),playPoly:Ue,mapBounds:Bh,tower:qe,points:At.map(s=>({id:s.id,desc:s.desc,x:s.x,y:s.y,z:s.z}))};
