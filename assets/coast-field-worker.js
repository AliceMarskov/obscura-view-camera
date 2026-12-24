"use strict";(()=>{var Fi=0,lo=1,pi=2;var Hs=1;var Ws=100;var Xs=204,qs=205;var uo=0,ho=1,fo=2,Ni=3,po=4,mo=5,go=6,vo=7,Va=0;var xo=300;var mn=1e3,Ri=1001,ci=1002;var Mn=1006;var nr=1008;var Ga=1009;var Ha=1015;var yo=1023;var Bi=2300,zr=2301,Br=2302,Ys=2400,Zs=2401,$s=2402;var Wa=0;var nn="",at="srgb",Js="srgb-linear",Ks="linear",Or="srgb";var Ln=7680;var js=519;var Qs=35044;var Ii=2e3,eo=2001;var Nn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let i=n[e];if(i!==void 0){let s=i.indexOf(t);s!==-1&&i.splice(s,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let i=n.slice(0);for(let s=0,o=i.length;s<o;s++)i[s].call(this,e);e.target=null}}},tt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],ya=1234567,Xa=Math.PI/180,_o=180/Math.PI;function Gn(){let r=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(tt[r&255]+tt[r>>8&255]+tt[r>>16&255]+tt[r>>24&255]+"-"+tt[e&255]+tt[e>>8&255]+"-"+tt[e>>16&15|64]+tt[e>>24&255]+"-"+tt[t&63|128]+tt[t>>8&255]+"-"+tt[t>>16&255]+tt[t>>24&255]+tt[n&255]+tt[n>>8&255]+tt[n>>16&255]+tt[n>>24&255]).toLowerCase()}function xe(r,e,t){return Math.max(e,Math.min(t,r))}function bo(r,e){return(r%e+e)%e}function gl(r,e,t,n,i){return n+(r-e)*(i-n)/(t-e)}function vl(r,e,t){return r!==e?(t-r)/(e-r):0}function Ui(r,e,t){return(1-t)*r+t*e}function xl(r,e,t,n){return Ui(r,e,1-Math.exp(-t*n))}function yl(r,e=1){return e-Math.abs(bo(r,e*2)-e)}function _l(r,e,t){return r<=e?0:r>=t?1:(r=(r-e)/(t-e),r*r*(3-2*r))}function bl(r,e,t){return r<=e?0:r>=t?1:(r=(r-e)/(t-e),r*r*r*(r*(r*6-15)+10))}function Ml(r,e){return r+Math.floor(Math.random()*(e-r+1))}function Sl(r,e){return r+Math.random()*(e-r)}function wl(r){return r*(.5-Math.random())}function Tl(r){r!==void 0&&(ya=r);let e=ya+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Al(r){return r*Xa}function El(r){return r*_o}function Cl(r){return(r&r-1)===0&&r!==0}function Rl(r){return Math.pow(2,Math.ceil(Math.log(r)/Math.LN2))}function Il(r){return Math.pow(2,Math.floor(Math.log(r)/Math.LN2))}function Pl(r,e,t,n,i){let s=Math.cos,o=Math.sin,a=s(t/2),c=o(t/2),l=s((e+n)/2),u=o((e+n)/2),h=s((e-n)/2),p=o((e-n)/2),f=s((n-e)/2),d=o((n-e)/2);switch(i){case"XYX":r.set(a*u,c*h,c*p,a*l);break;case"YZY":r.set(c*p,a*u,c*h,a*l);break;case"ZXZ":r.set(c*h,c*p,a*u,a*l);break;case"XZX":r.set(a*u,c*d,c*f,a*l);break;case"YXY":r.set(c*f,a*u,c*d,a*l);break;case"ZYZ":r.set(c*d,c*f,a*u,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function oi(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return r/4294967295;case Uint16Array:return r/65535;case Uint8Array:return r/255;case Int32Array:return Math.max(r/2147483647,-1);case Int16Array:return Math.max(r/32767,-1);case Int8Array:return Math.max(r/127,-1);default:throw new Error("Invalid component type.")}}function ot(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return Math.round(r*4294967295);case Uint16Array:return Math.round(r*65535);case Uint8Array:return Math.round(r*255);case Int32Array:return Math.round(r*2147483647);case Int16Array:return Math.round(r*32767);case Int8Array:return Math.round(r*127);default:throw new Error("Invalid component type.")}}var Z={DEG2RAD:Xa,RAD2DEG:_o,generateUUID:Gn,clamp:xe,euclideanModulo:bo,mapLinear:gl,inverseLerp:vl,lerp:Ui,damp:xl,pingpong:yl,smoothstep:_l,smootherstep:bl,randInt:Ml,randFloat:Sl,randFloatSpread:wl,seededRandom:Tl,degToRad:Al,radToDeg:El,isPowerOfTwo:Cl,ceilPowerOfTwo:Rl,floorPowerOfTwo:Il,setQuaternionFromProperEuler:Pl,normalize:ot,denormalize:oi},J=class r{constructor(e=0,t=0){r.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=xe(this.x,e.x,t.x),this.y=xe(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=xe(this.x,e,t),this.y=xe(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(xe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(xe(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),i=Math.sin(t),s=this.x-e.x,o=this.y-e.y;return this.x=s*n-o*i+e.x,this.y=s*i+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},jt=class{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,s,o,a){let c=n[i+0],l=n[i+1],u=n[i+2],h=n[i+3],p=s[o+0],f=s[o+1],d=s[o+2],m=s[o+3];if(a===0){e[t+0]=c,e[t+1]=l,e[t+2]=u,e[t+3]=h;return}if(a===1){e[t+0]=p,e[t+1]=f,e[t+2]=d,e[t+3]=m;return}if(h!==m||c!==p||l!==f||u!==d){let v=1-a,g=c*p+l*f+u*d+h*m,y=g>=0?1:-1,x=1-g*g;if(x>Number.EPSILON){let _=Math.sqrt(x),b=Math.atan2(_,g*y);v=Math.sin(v*b)/_,a=Math.sin(a*b)/_}let M=a*y;if(c=c*v+p*M,l=l*v+f*M,u=u*v+d*M,h=h*v+m*M,v===1-a){let _=1/Math.sqrt(c*c+l*l+u*u+h*h);c*=_,l*=_,u*=_,h*=_}}e[t]=c,e[t+1]=l,e[t+2]=u,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,i,s,o){let a=n[i],c=n[i+1],l=n[i+2],u=n[i+3],h=s[o],p=s[o+1],f=s[o+2],d=s[o+3];return e[t]=a*d+u*h+c*f-l*p,e[t+1]=c*d+u*p+l*h-a*f,e[t+2]=l*d+u*f+a*p-c*h,e[t+3]=u*d-a*h-c*p-l*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,i=e._y,s=e._z,o=e._order,a=Math.cos,c=Math.sin,l=a(n/2),u=a(i/2),h=a(s/2),p=c(n/2),f=c(i/2),d=c(s/2);switch(o){case"XYZ":this._x=p*u*h+l*f*d,this._y=l*f*h-p*u*d,this._z=l*u*d+p*f*h,this._w=l*u*h-p*f*d;break;case"YXZ":this._x=p*u*h+l*f*d,this._y=l*f*h-p*u*d,this._z=l*u*d-p*f*h,this._w=l*u*h+p*f*d;break;case"ZXY":this._x=p*u*h-l*f*d,this._y=l*f*h+p*u*d,this._z=l*u*d+p*f*h,this._w=l*u*h-p*f*d;break;case"ZYX":this._x=p*u*h-l*f*d,this._y=l*f*h+p*u*d,this._z=l*u*d-p*f*h,this._w=l*u*h+p*f*d;break;case"YZX":this._x=p*u*h+l*f*d,this._y=l*f*h+p*u*d,this._z=l*u*d-p*f*h,this._w=l*u*h-p*f*d;break;case"XZY":this._x=p*u*h-l*f*d,this._y=l*f*h-p*u*d,this._z=l*u*d+p*f*h,this._w=l*u*h+p*f*d;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],i=t[4],s=t[8],o=t[1],a=t[5],c=t[9],l=t[2],u=t[6],h=t[10],p=n+a+h;if(p>0){let f=.5/Math.sqrt(p+1);this._w=.25/f,this._x=(u-c)*f,this._y=(s-l)*f,this._z=(o-i)*f}else if(n>a&&n>h){let f=2*Math.sqrt(1+n-a-h);this._w=(u-c)/f,this._x=.25*f,this._y=(i+o)/f,this._z=(s+l)/f}else if(a>h){let f=2*Math.sqrt(1+a-n-h);this._w=(s-l)/f,this._x=(i+o)/f,this._y=.25*f,this._z=(c+u)/f}else{let f=2*Math.sqrt(1+h-n-a);this._w=(o-i)/f,this._x=(s+l)/f,this._y=(c+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(xe(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,i=e._y,s=e._z,o=e._w,a=t._x,c=t._y,l=t._z,u=t._w;return this._x=n*u+o*a+i*l-s*c,this._y=i*u+o*c+s*a-n*l,this._z=s*u+o*l+n*c-i*a,this._w=o*u-n*a-i*c-s*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,i=this._y,s=this._z,o=this._w,a=o*e._w+n*e._x+i*e._y+s*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=n,this._y=i,this._z=s,this;let c=1-a*a;if(c<=Number.EPSILON){let f=1-t;return this._w=f*o+t*this._w,this._x=f*n+t*this._x,this._y=f*i+t*this._y,this._z=f*s+t*this._z,this.normalize(),this}let l=Math.sqrt(c),u=Math.atan2(l,a),h=Math.sin((1-t)*u)/l,p=Math.sin(t*u)/l;return this._w=o*h+this._w*p,this._x=n*h+this._x*p,this._y=i*h+this._y*p,this._z=s*h+this._z*p,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},D=class r{constructor(e=0,t=0,n=0){r.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(_a.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(_a.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6]*i,this.y=s[1]*t+s[4]*n+s[7]*i,this.z=s[2]*t+s[5]*n+s[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,s=e.elements,o=1/(s[3]*t+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*t+s[4]*n+s[8]*i+s[12])*o,this.y=(s[1]*t+s[5]*n+s[9]*i+s[13])*o,this.z=(s[2]*t+s[6]*n+s[10]*i+s[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,i=this.z,s=e.x,o=e.y,a=e.z,c=e.w,l=2*(o*i-a*n),u=2*(a*t-s*i),h=2*(s*n-o*t);return this.x=t+c*l+o*h-a*u,this.y=n+c*u+a*l-s*h,this.z=i+c*h+s*u-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*i,this.y=s[1]*t+s[5]*n+s[9]*i,this.z=s[2]*t+s[6]*n+s[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=xe(this.x,e.x,t.x),this.y=xe(this.y,e.y,t.y),this.z=xe(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=xe(this.x,e,t),this.y=xe(this.y,e,t),this.z=xe(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(xe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,i=e.y,s=e.z,o=t.x,a=t.y,c=t.z;return this.x=i*c-s*a,this.y=s*o-n*c,this.z=n*a-i*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return _s.copy(this).projectOnVector(e),this.sub(_s)}reflect(e){return this.sub(_s.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(xe(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},_s=new D,_a=new jt,Se=class r{constructor(e,t,n,i,s,o,a,c,l){r.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,o,a,c,l)}set(e,t,n,i,s,o,a,c,l){let u=this.elements;return u[0]=e,u[1]=i,u[2]=a,u[3]=t,u[4]=s,u[5]=c,u[6]=n,u[7]=o,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,s=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],u=n[4],h=n[7],p=n[2],f=n[5],d=n[8],m=i[0],v=i[3],g=i[6],y=i[1],x=i[4],M=i[7],_=i[2],b=i[5],A=i[8];return s[0]=o*m+a*y+c*_,s[3]=o*v+a*x+c*b,s[6]=o*g+a*M+c*A,s[1]=l*m+u*y+h*_,s[4]=l*v+u*x+h*b,s[7]=l*g+u*M+h*A,s[2]=p*m+f*y+d*_,s[5]=p*v+f*x+d*b,s[8]=p*g+f*M+d*A,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],o=e[4],a=e[5],c=e[6],l=e[7],u=e[8];return t*o*u-t*a*l-n*s*u+n*a*c+i*s*l-i*o*c}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],o=e[4],a=e[5],c=e[6],l=e[7],u=e[8],h=u*o-a*l,p=a*c-u*s,f=l*s-o*c,d=t*h+n*p+i*f;if(d===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/d;return e[0]=h*m,e[1]=(i*l-u*n)*m,e[2]=(a*n-i*o)*m,e[3]=p*m,e[4]=(u*t-i*c)*m,e[5]=(i*s-a*t)*m,e[6]=f*m,e[7]=(n*c-l*t)*m,e[8]=(o*t-n*s)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,s,o,a){let c=Math.cos(s),l=Math.sin(s);return this.set(n*c,n*l,-n*(c*o+l*a)+o+e,-i*l,i*c,-i*(-l*o+c*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(bs.makeScale(e,t)),this}rotate(e){return this.premultiply(bs.makeRotation(-e)),this}translate(e,t){return this.premultiply(bs.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},bs=new Se;function qa(r){for(let e=r.length-1;e>=0;--e)if(r[e]>=65535)return!0;return!1}function to(r){return document.createElementNS("http://www.w3.org/1999/xhtml",r)}var ba={};function no(r){r in ba||(ba[r]=!0,console.warn(r))}var Ma=new Se().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Sa=new Se().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Ul(){let r={enabled:!0,workingColorSpace:Js,spaces:{},convert:function(i,s,o){return this.enabled===!1||s===o||!s||!o||(this.spaces[s].transfer===Or&&(i.r=Kt(i.r),i.g=Kt(i.g),i.b=Kt(i.b)),this.spaces[s].primaries!==this.spaces[o].primaries&&(i.applyMatrix3(this.spaces[s].toXYZ),i.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Or&&(i.r=ai(i.r),i.g=ai(i.g),i.b=ai(i.b))),i},workingToColorSpace:function(i,s){return this.convert(i,this.workingColorSpace,s)},colorSpaceToWorking:function(i,s){return this.convert(i,s,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===nn?Ks:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,s=this.workingColorSpace){return i.fromArray(this.spaces[s].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,s,o){return i.copy(this.spaces[s].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(i,s){return no("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),r.workingToColorSpace(i,s)},toWorkingColorSpace:function(i,s){return no("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),r.colorSpaceToWorking(i,s)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return r.define({[Js]:{primaries:e,whitePoint:n,transfer:Ks,toXYZ:Ma,fromXYZ:Sa,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:at},outputColorSpaceConfig:{drawingBufferColorSpace:at}},[at]:{primaries:e,whitePoint:n,transfer:Or,toXYZ:Ma,fromXYZ:Sa,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:at}}}),r}var St=Ul();function Kt(r){return r<.04045?r*.0773993808:Math.pow(r*.9478672986+.0521327014,2.4)}function ai(r){return r<.0031308?r*12.92:1.055*Math.pow(r,.41666)-.055}var Jn,kr=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Jn===void 0&&(Jn=to("canvas")),Jn.width=e.width,Jn.height=e.height;let i=Jn.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),n=Jn}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=to("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let i=n.getImageData(0,0,e.width,e.height),s=i.data;for(let o=0;o<s.length;o++)s[o]=Kt(s[o]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Kt(t[n]/255)*255):t[n]=Kt(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Dl=0,Vr=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Dl++}),this.uuid=Gn(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let o=0,a=i.length;o<a;o++)i[o].isDataTexture?s.push(Ms(i[o].image)):s.push(Ms(i[o]))}else s=Ms(i);n.url=s}return t||(e.images[this.uuid]=n),n}};function Ms(r){return typeof HTMLImageElement<"u"&&r instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&r instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&r instanceof ImageBitmap?kr.getDataURL(r):r.data?{data:Array.from(r.data),width:r.width,height:r.height,type:r.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Ll=0,Ss=new D,gn=class r extends Nn{constructor(e=r.DEFAULT_IMAGE,t=r.DEFAULT_MAPPING,n=Ri,i=Ri,s=Mn,o=nr,a=yo,c=Ga,l=r.DEFAULT_ANISOTROPY,u=nn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Ll++}),this.uuid=Gn(),this.name="",this.source=new Vr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new J(0,0),this.repeat=new J(1,1),this.center=new J(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Se,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Ss).x}get height(){return this.source.getSize(Ss).y}get depth(){return this.source.getSize(Ss).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==xo)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case mn:e.x=e.x-Math.floor(e.x);break;case Ri:e.x=e.x<0?0:1;break;case ci:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case mn:e.y=e.y-Math.floor(e.y);break;case Ri:e.y=e.y<0?0:1;break;case ci:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};gn.DEFAULT_IMAGE=null;gn.DEFAULT_MAPPING=xo;gn.DEFAULT_ANISOTROPY=1;var li=class r{constructor(e=0,t=0,n=0,i=1){r.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,s=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*i+o[12]*s,this.y=o[1]*t+o[5]*n+o[9]*i+o[13]*s,this.z=o[2]*t+o[6]*n+o[10]*i+o[14]*s,this.w=o[3]*t+o[7]*n+o[11]*i+o[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,s,c=e.elements,l=c[0],u=c[4],h=c[8],p=c[1],f=c[5],d=c[9],m=c[2],v=c[6],g=c[10];if(Math.abs(u-p)<.01&&Math.abs(h-m)<.01&&Math.abs(d-v)<.01){if(Math.abs(u+p)<.1&&Math.abs(h+m)<.1&&Math.abs(d+v)<.1&&Math.abs(l+f+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let x=(l+1)/2,M=(f+1)/2,_=(g+1)/2,b=(u+p)/4,A=(h+m)/4,S=(d+v)/4;return x>M&&x>_?x<.01?(n=0,i=.707106781,s=.707106781):(n=Math.sqrt(x),i=b/n,s=A/n):M>_?M<.01?(n=.707106781,i=0,s=.707106781):(i=Math.sqrt(M),n=b/i,s=S/i):_<.01?(n=.707106781,i=.707106781,s=0):(s=Math.sqrt(_),n=A/s,i=S/s),this.set(n,i,s,t),this}let y=Math.sqrt((v-d)*(v-d)+(h-m)*(h-m)+(p-u)*(p-u));return Math.abs(y)<.001&&(y=1),this.x=(v-d)/y,this.y=(h-m)/y,this.z=(p-u)/y,this.w=Math.acos((l+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=xe(this.x,e.x,t.x),this.y=xe(this.y,e.y,t.y),this.z=xe(this.z,e.z,t.z),this.w=xe(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=xe(this.x,e,t),this.y=xe(this.y,e,t),this.z=xe(this.z,e,t),this.w=xe(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(xe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};var vn=class{constructor(e=new D(1/0,1/0,1/0),t=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Pt.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Pt.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Pt.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let s=n.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=s.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,Pt):Pt.fromBufferAttribute(s,o),Pt.applyMatrix4(e.matrixWorld),this.expandByPoint(Pt);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),vr.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),vr.copy(n.boundingBox)),vr.applyMatrix4(e.matrixWorld),this.union(vr)}let i=e.children;for(let s=0,o=i.length;s<o;s++)this.expandByObject(i[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Pt),Pt.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Ti),xr.subVectors(this.max,Ti),Kn.subVectors(e.a,Ti),jn.subVectors(e.b,Ti),Qn.subVectors(e.c,Ti),un.subVectors(jn,Kn),hn.subVectors(Qn,jn),Pn.subVectors(Kn,Qn);let t=[0,-un.z,un.y,0,-hn.z,hn.y,0,-Pn.z,Pn.y,un.z,0,-un.x,hn.z,0,-hn.x,Pn.z,0,-Pn.x,-un.y,un.x,0,-hn.y,hn.x,0,-Pn.y,Pn.x,0];return!ws(t,Kn,jn,Qn,xr)||(t=[1,0,0,0,1,0,0,0,1],!ws(t,Kn,jn,Qn,xr))?!1:(yr.crossVectors(un,hn),t=[yr.x,yr.y,yr.z],ws(t,Kn,jn,Qn,xr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Pt).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Pt).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Xt[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Xt[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Xt[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Xt[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Xt[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Xt[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Xt[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Xt[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Xt),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Xt=[new D,new D,new D,new D,new D,new D,new D,new D],Pt=new D,vr=new vn,Kn=new D,jn=new D,Qn=new D,un=new D,hn=new D,Pn=new D,Ti=new D,xr=new D,yr=new D,Un=new D;function ws(r,e,t,n,i){for(let s=0,o=r.length-3;s<=o;s+=3){Un.fromArray(r,s);let a=i.x*Math.abs(Un.x)+i.y*Math.abs(Un.y)+i.z*Math.abs(Un.z),c=e.dot(Un),l=t.dot(Un),u=n.dot(Un);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>a)return!1}return!0}var Fl=new vn,Ai=new D,Ts=new D,Oi=class{constructor(e=new D,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Fl.setFromPoints(e).getCenter(n);let i=0;for(let s=0,o=e.length;s<o;s++)i=Math.max(i,n.distanceToSquared(e[s]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ai.subVectors(e,this.center);let t=Ai.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(Ai,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ts.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ai.copy(e.center).add(Ts)),this.expandByPoint(Ai.copy(e.center).sub(Ts))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},qt=new D,As=new D,_r=new D,fn=new D,Es=new D,br=new D,Cs=new D,Bn=class{constructor(e=new D,t=new D(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,qt)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=qt.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(qt.copy(this.origin).addScaledVector(this.direction,t),qt.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){As.copy(e).add(t).multiplyScalar(.5),_r.copy(t).sub(e).normalize(),fn.copy(this.origin).sub(As);let s=e.distanceTo(t)*.5,o=-this.direction.dot(_r),a=fn.dot(this.direction),c=-fn.dot(_r),l=fn.lengthSq(),u=Math.abs(1-o*o),h,p,f,d;if(u>0)if(h=o*c-a,p=o*a-c,d=s*u,h>=0)if(p>=-d)if(p<=d){let m=1/u;h*=m,p*=m,f=h*(h+o*p+2*a)+p*(o*h+p+2*c)+l}else p=s,h=Math.max(0,-(o*p+a)),f=-h*h+p*(p+2*c)+l;else p=-s,h=Math.max(0,-(o*p+a)),f=-h*h+p*(p+2*c)+l;else p<=-d?(h=Math.max(0,-(-o*s+a)),p=h>0?-s:Math.min(Math.max(-s,-c),s),f=-h*h+p*(p+2*c)+l):p<=d?(h=0,p=Math.min(Math.max(-s,-c),s),f=p*(p+2*c)+l):(h=Math.max(0,-(o*s+a)),p=h>0?s:Math.min(Math.max(-s,-c),s),f=-h*h+p*(p+2*c)+l);else p=o>0?-s:s,h=Math.max(0,-(o*p+a)),f=-h*h+p*(p+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,h),i&&i.copy(As).addScaledVector(_r,p),f}intersectSphere(e,t){qt.subVectors(e.center,this.origin);let n=qt.dot(this.direction),i=qt.dot(qt)-n*n,s=e.radius*e.radius;if(i>s)return null;let o=Math.sqrt(s-i),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,s,o,a,c,l=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,p=this.origin;return l>=0?(n=(e.min.x-p.x)*l,i=(e.max.x-p.x)*l):(n=(e.max.x-p.x)*l,i=(e.min.x-p.x)*l),u>=0?(s=(e.min.y-p.y)*u,o=(e.max.y-p.y)*u):(s=(e.max.y-p.y)*u,o=(e.min.y-p.y)*u),n>o||s>i||((s>n||isNaN(n))&&(n=s),(o<i||isNaN(i))&&(i=o),h>=0?(a=(e.min.z-p.z)*h,c=(e.max.z-p.z)*h):(a=(e.max.z-p.z)*h,c=(e.min.z-p.z)*h),n>c||a>i)||((a>n||n!==n)&&(n=a),(c<i||i!==i)&&(i=c),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,qt)!==null}intersectTriangle(e,t,n,i,s){Es.subVectors(t,e),br.subVectors(n,e),Cs.crossVectors(Es,br);let o=this.direction.dot(Cs),a;if(o>0){if(i)return null;a=1}else if(o<0)a=-1,o=-o;else return null;fn.subVectors(this.origin,e);let c=a*this.direction.dot(br.crossVectors(fn,br));if(c<0)return null;let l=a*this.direction.dot(Es.cross(fn));if(l<0||c+l>o)return null;let u=-a*fn.dot(Cs);return u<0?null:this.at(u/o,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},pt=class r{constructor(e,t,n,i,s,o,a,c,l,u,h,p,f,d,m,v){r.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,o,a,c,l,u,h,p,f,d,m,v)}set(e,t,n,i,s,o,a,c,l,u,h,p,f,d,m,v){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=i,g[1]=s,g[5]=o,g[9]=a,g[13]=c,g[2]=l,g[6]=u,g[10]=h,g[14]=p,g[3]=f,g[7]=d,g[11]=m,g[15]=v,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new r().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,i=1/ei.setFromMatrixColumn(e,0).length(),s=1/ei.setFromMatrixColumn(e,1).length(),o=1/ei.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*s,t[5]=n[5]*s,t[6]=n[6]*s,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,i=e.y,s=e.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(i),l=Math.sin(i),u=Math.cos(s),h=Math.sin(s);if(e.order==="XYZ"){let p=o*u,f=o*h,d=a*u,m=a*h;t[0]=c*u,t[4]=-c*h,t[8]=l,t[1]=f+d*l,t[5]=p-m*l,t[9]=-a*c,t[2]=m-p*l,t[6]=d+f*l,t[10]=o*c}else if(e.order==="YXZ"){let p=c*u,f=c*h,d=l*u,m=l*h;t[0]=p+m*a,t[4]=d*a-f,t[8]=o*l,t[1]=o*h,t[5]=o*u,t[9]=-a,t[2]=f*a-d,t[6]=m+p*a,t[10]=o*c}else if(e.order==="ZXY"){let p=c*u,f=c*h,d=l*u,m=l*h;t[0]=p-m*a,t[4]=-o*h,t[8]=d+f*a,t[1]=f+d*a,t[5]=o*u,t[9]=m-p*a,t[2]=-o*l,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){let p=o*u,f=o*h,d=a*u,m=a*h;t[0]=c*u,t[4]=d*l-f,t[8]=p*l+m,t[1]=c*h,t[5]=m*l+p,t[9]=f*l-d,t[2]=-l,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){let p=o*c,f=o*l,d=a*c,m=a*l;t[0]=c*u,t[4]=m-p*h,t[8]=d*h+f,t[1]=h,t[5]=o*u,t[9]=-a*u,t[2]=-l*u,t[6]=f*h+d,t[10]=p-m*h}else if(e.order==="XZY"){let p=o*c,f=o*l,d=a*c,m=a*l;t[0]=c*u,t[4]=-h,t[8]=l*u,t[1]=p*h+m,t[5]=o*u,t[9]=f*h-d,t[2]=d*h-f,t[6]=a*u,t[10]=m*h+p}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Nl,e,Bl)}lookAt(e,t,n){let i=this.elements;return ft.subVectors(e,t),ft.lengthSq()===0&&(ft.z=1),ft.normalize(),dn.crossVectors(n,ft),dn.lengthSq()===0&&(Math.abs(n.z)===1?ft.x+=1e-4:ft.z+=1e-4,ft.normalize(),dn.crossVectors(n,ft)),dn.normalize(),Mr.crossVectors(ft,dn),i[0]=dn.x,i[4]=Mr.x,i[8]=ft.x,i[1]=dn.y,i[5]=Mr.y,i[9]=ft.y,i[2]=dn.z,i[6]=Mr.z,i[10]=ft.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,s=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],u=n[1],h=n[5],p=n[9],f=n[13],d=n[2],m=n[6],v=n[10],g=n[14],y=n[3],x=n[7],M=n[11],_=n[15],b=i[0],A=i[4],S=i[8],w=i[12],T=i[1],E=i[5],I=i[9],R=i[13],C=i[2],U=i[6],P=i[10],L=i[14],V=i[3],F=i[7],O=i[11],B=i[15];return s[0]=o*b+a*T+c*C+l*V,s[4]=o*A+a*E+c*U+l*F,s[8]=o*S+a*I+c*P+l*O,s[12]=o*w+a*R+c*L+l*B,s[1]=u*b+h*T+p*C+f*V,s[5]=u*A+h*E+p*U+f*F,s[9]=u*S+h*I+p*P+f*O,s[13]=u*w+h*R+p*L+f*B,s[2]=d*b+m*T+v*C+g*V,s[6]=d*A+m*E+v*U+g*F,s[10]=d*S+m*I+v*P+g*O,s[14]=d*w+m*R+v*L+g*B,s[3]=y*b+x*T+M*C+_*V,s[7]=y*A+x*E+M*U+_*F,s[11]=y*S+x*I+M*P+_*O,s[15]=y*w+x*R+M*L+_*B,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],i=e[8],s=e[12],o=e[1],a=e[5],c=e[9],l=e[13],u=e[2],h=e[6],p=e[10],f=e[14],d=e[3],m=e[7],v=e[11],g=e[15];return d*(+s*c*h-i*l*h-s*a*p+n*l*p+i*a*f-n*c*f)+m*(+t*c*f-t*l*p+s*o*p-i*o*f+i*l*u-s*c*u)+v*(+t*l*h-t*a*f-s*o*h+n*o*f+s*a*u-n*l*u)+g*(-i*a*u-t*c*h+t*a*p+i*o*h-n*o*p+n*c*u)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],o=e[4],a=e[5],c=e[6],l=e[7],u=e[8],h=e[9],p=e[10],f=e[11],d=e[12],m=e[13],v=e[14],g=e[15],y=h*v*l-m*p*l+m*c*f-a*v*f-h*c*g+a*p*g,x=d*p*l-u*v*l-d*c*f+o*v*f+u*c*g-o*p*g,M=u*m*l-d*h*l+d*a*f-o*m*f-u*a*g+o*h*g,_=d*h*c-u*m*c-d*a*p+o*m*p+u*a*v-o*h*v,b=t*y+n*x+i*M+s*_;if(b===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/b;return e[0]=y*A,e[1]=(m*p*s-h*v*s-m*i*f+n*v*f+h*i*g-n*p*g)*A,e[2]=(a*v*s-m*c*s+m*i*l-n*v*l-a*i*g+n*c*g)*A,e[3]=(h*c*s-a*p*s-h*i*l+n*p*l+a*i*f-n*c*f)*A,e[4]=x*A,e[5]=(u*v*s-d*p*s+d*i*f-t*v*f-u*i*g+t*p*g)*A,e[6]=(d*c*s-o*v*s-d*i*l+t*v*l+o*i*g-t*c*g)*A,e[7]=(o*p*s-u*c*s+u*i*l-t*p*l-o*i*f+t*c*f)*A,e[8]=M*A,e[9]=(d*h*s-u*m*s-d*n*f+t*m*f+u*n*g-t*h*g)*A,e[10]=(o*m*s-d*a*s+d*n*l-t*m*l-o*n*g+t*a*g)*A,e[11]=(u*a*s-o*h*s-u*n*l+t*h*l+o*n*f-t*a*f)*A,e[12]=_*A,e[13]=(u*m*i-d*h*i+d*n*p-t*m*p-u*n*v+t*h*v)*A,e[14]=(d*a*i-o*m*i-d*n*c+t*m*c+o*n*v-t*a*v)*A,e[15]=(o*h*i-u*a*i+u*n*c-t*h*c-o*n*p+t*a*p)*A,this}scale(e){let t=this.elements,n=e.x,i=e.y,s=e.z;return t[0]*=n,t[4]*=i,t[8]*=s,t[1]*=n,t[5]*=i,t[9]*=s,t[2]*=n,t[6]*=i,t[10]*=s,t[3]*=n,t[7]*=i,t[11]*=s,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),i=Math.sin(t),s=1-n,o=e.x,a=e.y,c=e.z,l=s*o,u=s*a;return this.set(l*o+n,l*a-i*c,l*c+i*a,0,l*a+i*c,u*a+n,u*c-i*o,0,l*c-i*a,u*c+i*o,s*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,s,o){return this.set(1,n,s,0,e,1,o,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){let i=this.elements,s=t._x,o=t._y,a=t._z,c=t._w,l=s+s,u=o+o,h=a+a,p=s*l,f=s*u,d=s*h,m=o*u,v=o*h,g=a*h,y=c*l,x=c*u,M=c*h,_=n.x,b=n.y,A=n.z;return i[0]=(1-(m+g))*_,i[1]=(f+M)*_,i[2]=(d-x)*_,i[3]=0,i[4]=(f-M)*b,i[5]=(1-(p+g))*b,i[6]=(v+y)*b,i[7]=0,i[8]=(d+x)*A,i[9]=(v-y)*A,i[10]=(1-(p+m))*A,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){let i=this.elements,s=ei.set(i[0],i[1],i[2]).length(),o=ei.set(i[4],i[5],i[6]).length(),a=ei.set(i[8],i[9],i[10]).length();this.determinant()<0&&(s=-s),e.x=i[12],e.y=i[13],e.z=i[14],Ut.copy(this);let l=1/s,u=1/o,h=1/a;return Ut.elements[0]*=l,Ut.elements[1]*=l,Ut.elements[2]*=l,Ut.elements[4]*=u,Ut.elements[5]*=u,Ut.elements[6]*=u,Ut.elements[8]*=h,Ut.elements[9]*=h,Ut.elements[10]*=h,t.setFromRotationMatrix(Ut),n.x=s,n.y=o,n.z=a,this}makePerspective(e,t,n,i,s,o,a=Ii,c=!1){let l=this.elements,u=2*s/(t-e),h=2*s/(n-i),p=(t+e)/(t-e),f=(n+i)/(n-i),d,m;if(c)d=s/(o-s),m=o*s/(o-s);else if(a===Ii)d=-(o+s)/(o-s),m=-2*o*s/(o-s);else if(a===eo)d=-o/(o-s),m=-o*s/(o-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=u,l[4]=0,l[8]=p,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=d,l[14]=m,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,i,s,o,a=Ii,c=!1){let l=this.elements,u=2/(t-e),h=2/(n-i),p=-(t+e)/(t-e),f=-(n+i)/(n-i),d,m;if(c)d=1/(o-s),m=o/(o-s);else if(a===Ii)d=-2/(o-s),m=-(o+s)/(o-s);else if(a===eo)d=-1/(o-s),m=-s/(o-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=u,l[4]=0,l[8]=0,l[12]=p,l[1]=0,l[5]=h,l[9]=0,l[13]=f,l[2]=0,l[6]=0,l[10]=d,l[14]=m,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},ei=new D,Ut=new pt,Nl=new D(0,0,0),Bl=new D(1,1,1),dn=new D,Mr=new D,ft=new D,wa=new pt,Ta=new jt,On=class r{constructor(e=0,t=0,n=0,i=r.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let i=e.elements,s=i[0],o=i[4],a=i[8],c=i[1],l=i[5],u=i[9],h=i[2],p=i[6],f=i[10];switch(t){case"XYZ":this._y=Math.asin(xe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-o,s)):(this._x=Math.atan2(p,l),this._z=0);break;case"YXZ":this._x=Math.asin(-xe(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,s),this._z=0);break;case"ZXY":this._x=Math.asin(xe(p,-1,1)),Math.abs(p)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-xe(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(p,f),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(xe(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-h,s)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-xe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(p,l),this._y=Math.atan2(a,s)):(this._x=Math.atan2(-u,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return wa.makeRotationFromQuaternion(e),this.setFromRotationMatrix(wa,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Ta.setFromEuler(this),this.setFromQuaternion(Ta,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};On.DEFAULT_ORDER="XYZ";var zi=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Ol=0,Aa=new D,ti=new jt,Yt=new pt,Sr=new D,Ei=new D,zl=new D,kl=new jt,Ea=new D(1,0,0),Ca=new D(0,1,0),Ra=new D(0,0,1),Ia={type:"added"},Vl={type:"removed"},ni={type:"childadded",child:null},Rs={type:"childremoved",child:null},Lt=class r extends Nn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Ol++}),this.uuid=Gn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=r.DEFAULT_UP.clone();let e=new D,t=new On,n=new jt,i=new D(1,1,1);function s(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(s),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new pt},normalMatrix:{value:new Se}}),this.matrix=new pt,this.matrixWorld=new pt,this.matrixAutoUpdate=r.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=r.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new zi,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ti.setFromAxisAngle(e,t),this.quaternion.multiply(ti),this}rotateOnWorldAxis(e,t){return ti.setFromAxisAngle(e,t),this.quaternion.premultiply(ti),this}rotateX(e){return this.rotateOnAxis(Ea,e)}rotateY(e){return this.rotateOnAxis(Ca,e)}rotateZ(e){return this.rotateOnAxis(Ra,e)}translateOnAxis(e,t){return Aa.copy(e).applyQuaternion(this.quaternion),this.position.add(Aa.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Ea,e)}translateY(e){return this.translateOnAxis(Ca,e)}translateZ(e){return this.translateOnAxis(Ra,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Yt.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Sr.copy(e):Sr.set(e,t,n);let i=this.parent;this.updateWorldMatrix(!0,!1),Ei.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Yt.lookAt(Ei,Sr,this.up):Yt.lookAt(Sr,Ei,this.up),this.quaternion.setFromRotationMatrix(Yt),i&&(Yt.extractRotation(i.matrixWorld),ti.setFromRotationMatrix(Yt),this.quaternion.premultiply(ti.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Ia),ni.child=e,this.dispatchEvent(ni),ni.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Vl),Rs.child=e,this.dispatchEvent(Rs),Rs.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Yt.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Yt.multiply(e.parent.matrixWorld)),e.applyMatrix4(Yt),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Ia),ni.child=e,this.dispatchEvent(ni),ni.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let i=this.children;for(let s=0,o=i.length;s<o;s++)i[s].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ei,e,zl),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ei,kl,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let i=this.children;for(let s=0,o=i.length;s<o;s++)i[s].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(a=>({...a})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(e),i.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function s(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){let h=c[l];s(e.shapes,h)}else s(e.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(s(e.materials,this.material[c]));i.material=a}else i.material=s(e.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];i.animations.push(s(e.animations,c))}}if(t){let a=o(e.geometries),c=o(e.materials),l=o(e.textures),u=o(e.images),h=o(e.shapes),p=o(e.skeletons),f=o(e.animations),d=o(e.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),p.length>0&&(n.skeletons=p),f.length>0&&(n.animations=f),d.length>0&&(n.nodes=d)}return n.object=i,n;function o(a){let c=[];for(let l in a){let u=a[l];delete u.metadata,c.push(u)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let i=e.children[n];this.add(i.clone())}return this}};Lt.DEFAULT_UP=new D(0,1,0);Lt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Lt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Dt=new D,Zt=new D,Is=new D,$t=new D,ii=new D,ri=new D,Pa=new D,Ps=new D,Us=new D,Ds=new D,Ls=new li,Fs=new li,Ns=new li,zt=class r{constructor(e=new D,t=new D,n=new D){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),Dt.subVectors(e,t),i.cross(Dt);let s=i.lengthSq();return s>0?i.multiplyScalar(1/Math.sqrt(s)):i.set(0,0,0)}static getBarycoord(e,t,n,i,s){Dt.subVectors(i,t),Zt.subVectors(n,t),Is.subVectors(e,t);let o=Dt.dot(Dt),a=Dt.dot(Zt),c=Dt.dot(Is),l=Zt.dot(Zt),u=Zt.dot(Is),h=o*l-a*a;if(h===0)return s.set(0,0,0),null;let p=1/h,f=(l*c-a*u)*p,d=(o*u-a*c)*p;return s.set(1-f-d,d,f)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,$t)===null?!1:$t.x>=0&&$t.y>=0&&$t.x+$t.y<=1}static getInterpolation(e,t,n,i,s,o,a,c){return this.getBarycoord(e,t,n,i,$t)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,$t.x),c.addScaledVector(o,$t.y),c.addScaledVector(a,$t.z),c)}static getInterpolatedAttribute(e,t,n,i,s,o){return Ls.setScalar(0),Fs.setScalar(0),Ns.setScalar(0),Ls.fromBufferAttribute(e,t),Fs.fromBufferAttribute(e,n),Ns.fromBufferAttribute(e,i),o.setScalar(0),o.addScaledVector(Ls,s.x),o.addScaledVector(Fs,s.y),o.addScaledVector(Ns,s.z),o}static isFrontFacing(e,t,n,i){return Dt.subVectors(n,t),Zt.subVectors(e,t),Dt.cross(Zt).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Dt.subVectors(this.c,this.b),Zt.subVectors(this.a,this.b),Dt.cross(Zt).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return r.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return r.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,s){return r.getInterpolation(e,this.a,this.b,this.c,t,n,i,s)}containsPoint(e){return r.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return r.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,i=this.b,s=this.c,o,a;ii.subVectors(i,n),ri.subVectors(s,n),Ps.subVectors(e,n);let c=ii.dot(Ps),l=ri.dot(Ps);if(c<=0&&l<=0)return t.copy(n);Us.subVectors(e,i);let u=ii.dot(Us),h=ri.dot(Us);if(u>=0&&h<=u)return t.copy(i);let p=c*h-u*l;if(p<=0&&c>=0&&u<=0)return o=c/(c-u),t.copy(n).addScaledVector(ii,o);Ds.subVectors(e,s);let f=ii.dot(Ds),d=ri.dot(Ds);if(d>=0&&f<=d)return t.copy(s);let m=f*l-c*d;if(m<=0&&l>=0&&d<=0)return a=l/(l-d),t.copy(n).addScaledVector(ri,a);let v=u*d-f*h;if(v<=0&&h-u>=0&&f-d>=0)return Pa.subVectors(s,i),a=(h-u)/(h-u+(f-d)),t.copy(i).addScaledVector(Pa,a);let g=1/(v+m+p);return o=m*g,a=p*g,t.copy(n).addScaledVector(ii,o).addScaledVector(ri,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Ya={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},pn={h:0,s:0,l:0},wr={h:0,s:0,l:0};function Bs(r,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?r+(e-r)*6*t:t<1/2?e:t<2/3?r+(e-r)*6*(2/3-t):r}var pe=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=at){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,St.colorSpaceToWorking(this,t),this}setRGB(e,t,n,i=St.workingColorSpace){return this.r=e,this.g=t,this.b=n,St.colorSpaceToWorking(this,i),this}setHSL(e,t,n,i=St.workingColorSpace){if(e=bo(e,1),t=xe(t,0,1),n=xe(n,0,1),t===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+t):n+t-n*t,o=2*n-s;this.r=Bs(o,s,e+1/3),this.g=Bs(o,s,e),this.b=Bs(o,s,e-1/3)}return St.colorSpaceToWorking(this,i),this}setStyle(e,t=at){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let s,o=i[1],a=i[2];switch(o){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){let s=i[1],o=s.length;if(o===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(s,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=at){let n=Ya[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Kt(e.r),this.g=Kt(e.g),this.b=Kt(e.b),this}copyLinearToSRGB(e){return this.r=ai(e.r),this.g=ai(e.g),this.b=ai(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=at){return St.workingToColorSpace(nt.copy(this),e),Math.round(xe(nt.r*255,0,255))*65536+Math.round(xe(nt.g*255,0,255))*256+Math.round(xe(nt.b*255,0,255))}getHexString(e=at){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=St.workingColorSpace){St.workingToColorSpace(nt.copy(this),t);let n=nt.r,i=nt.g,s=nt.b,o=Math.max(n,i,s),a=Math.min(n,i,s),c,l,u=(a+o)/2;if(a===o)c=0,l=0;else{let h=o-a;switch(l=u<=.5?h/(o+a):h/(2-o-a),o){case n:c=(i-s)/h+(i<s?6:0);break;case i:c=(s-n)/h+2;break;case s:c=(n-i)/h+4;break}c/=6}return e.h=c,e.s=l,e.l=u,e}getRGB(e,t=St.workingColorSpace){return St.workingToColorSpace(nt.copy(this),t),e.r=nt.r,e.g=nt.g,e.b=nt.b,e}getStyle(e=at){St.workingToColorSpace(nt.copy(this),e);let t=nt.r,n=nt.g,i=nt.b;return e!==at?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(pn),this.setHSL(pn.h+e,pn.s+t,pn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(pn),e.getHSL(wr);let n=Ui(pn.h,wr.h,t),i=Ui(pn.s,wr.s,t),s=Ui(pn.l,wr.l,t);return this.setHSL(n,i,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,i=this.b,s=e.elements;return this.r=s[0]*t+s[3]*n+s[6]*i,this.g=s[1]*t+s[4]*n+s[7]*i,this.b=s[2]*t+s[5]*n+s[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},nt=new pe;pe.NAMES=Ya;var Gl=0,ki=class extends Nn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Gl++}),this.uuid=Gn(),this.name="",this.type="Material",this.blending=Hs,this.side=Fi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Xs,this.blendDst=qs,this.blendEquation=Ws,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new pe(0,0,0),this.blendAlpha=0,this.depthFunc=Ni,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=js,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ln,this.stencilZFail=Ln,this.stencilZPass=Ln,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Hs&&(n.blending=this.blending),this.side!==Fi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Xs&&(n.blendSrc=this.blendSrc),this.blendDst!==qs&&(n.blendDst=this.blendDst),this.blendEquation!==Ws&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Ni&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==js&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ln&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ln&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ln&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(s){let o=[];for(let a in s){let c=s[a];delete c.metadata,o.push(c)}return o}if(t){let s=i(e.textures),o=i(e.images);s.length>0&&(n.textures=s),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let i=t.length;n=new Array(i);for(let s=0;s!==i;++s)n[s]=t[s].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Vi=class extends ki{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new pe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new On,this.combine=Va,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Jt=Hl();function Hl(){let r=new ArrayBuffer(4),e=new Float32Array(r),t=new Uint32Array(r),n=new Uint32Array(512),i=new Uint32Array(512);for(let c=0;c<256;++c){let l=c-127;l<-27?(n[c]=0,n[c|256]=32768,i[c]=24,i[c|256]=24):l<-14?(n[c]=1024>>-l-14,n[c|256]=1024>>-l-14|32768,i[c]=-l-1,i[c|256]=-l-1):l<=15?(n[c]=l+15<<10,n[c|256]=l+15<<10|32768,i[c]=13,i[c|256]=13):l<128?(n[c]=31744,n[c|256]=64512,i[c]=24,i[c|256]=24):(n[c]=31744,n[c|256]=64512,i[c]=13,i[c|256]=13)}let s=new Uint32Array(2048),o=new Uint32Array(64),a=new Uint32Array(64);for(let c=1;c<1024;++c){let l=c<<13,u=0;for(;(l&8388608)===0;)l<<=1,u-=8388608;l&=-8388609,u+=947912704,s[c]=l|u}for(let c=1024;c<2048;++c)s[c]=939524096+(c-1024<<13);for(let c=1;c<31;++c)o[c]=c<<23;o[31]=1199570944,o[32]=2147483648;for(let c=33;c<63;++c)o[c]=2147483648+(c-32<<23);o[63]=3347054592;for(let c=1;c<64;++c)c!==32&&(a[c]=1024);return{floatView:e,uint32View:t,baseTable:n,shiftTable:i,mantissaTable:s,exponentTable:o,offsetTable:a}}function Wl(r){Math.abs(r)>65504&&console.warn("THREE.DataUtils.toHalfFloat(): Value out of range."),r=xe(r,-65504,65504),Jt.floatView[0]=r;let e=Jt.uint32View[0],t=e>>23&511;return Jt.baseTable[t]+((e&8388607)>>Jt.shiftTable[t])}function Xl(r){let e=r>>10;return Jt.uint32View[0]=Jt.mantissaTable[Jt.offsetTable[e]+(r&1023)]+Jt.exponentTable[e],Jt.floatView[0]}var Gi=class{static toHalfFloat(e){return Wl(e)}static fromHalfFloat(e){return Xl(e)}},Ye=new D,Tr=new J,ql=0,Be=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ql++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Qs,this.updateRanges=[],this.gpuType=Ha,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Tr.fromBufferAttribute(this,t),Tr.applyMatrix3(e),this.setXY(t,Tr.x,Tr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Ye.fromBufferAttribute(this,t),Ye.applyMatrix3(e),this.setXYZ(t,Ye.x,Ye.y,Ye.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Ye.fromBufferAttribute(this,t),Ye.applyMatrix4(e),this.setXYZ(t,Ye.x,Ye.y,Ye.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Ye.fromBufferAttribute(this,t),Ye.applyNormalMatrix(e),this.setXYZ(t,Ye.x,Ye.y,Ye.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Ye.fromBufferAttribute(this,t),Ye.transformDirection(e),this.setXYZ(t,Ye.x,Ye.y,Ye.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=oi(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=ot(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=oi(t,this.array)),t}setX(e,t){return this.normalized&&(t=ot(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=oi(t,this.array)),t}setY(e,t){return this.normalized&&(t=ot(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=oi(t,this.array)),t}setZ(e,t){return this.normalized&&(t=ot(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=oi(t,this.array)),t}setW(e,t){return this.normalized&&(t=ot(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=ot(t,this.array),n=ot(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=ot(t,this.array),n=ot(n,this.array),i=ot(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,s){return e*=this.itemSize,this.normalized&&(t=ot(t,this.array),n=ot(n,this.array),i=ot(i,this.array),s=ot(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Qs&&(e.usage=this.usage),e}},Hi=class extends Be{constructor(e,t,n){super(new Int8Array(e),t,n)}},Wi=class extends Be{constructor(e,t,n){super(new Uint8Array(e),t,n)}};var Gr=class extends Be{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Hr=class extends Be{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var te=class extends Be{constructor(e,t,n){super(new Float32Array(e),t,n)}},Yl=0,Mt=new pt,Os=new Lt,si=new D,dt=new vn,Ci=new vn,Qe=new D,Ne=class r extends Nn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Yl++}),this.uuid=Gn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(qa(e)?Hr:Gr)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let s=new Se().getNormalMatrix(e);n.applyNormalMatrix(s),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Mt.makeRotationFromQuaternion(e),this.applyMatrix4(Mt),this}rotateX(e){return Mt.makeRotationX(e),this.applyMatrix4(Mt),this}rotateY(e){return Mt.makeRotationY(e),this.applyMatrix4(Mt),this}rotateZ(e){return Mt.makeRotationZ(e),this.applyMatrix4(Mt),this}translate(e,t,n){return Mt.makeTranslation(e,t,n),this.applyMatrix4(Mt),this}scale(e,t,n){return Mt.makeScale(e,t,n),this.applyMatrix4(Mt),this}lookAt(e){return Os.lookAt(e),Os.updateMatrix(),this.applyMatrix4(Os.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(si).negate(),this.translate(si.x,si.y,si.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let i=0,s=e.length;i<s;i++){let o=e[i];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new te(n,3))}else{let n=Math.min(e.length,t.count);for(let i=0;i<n;i++){let s=e[i];t.setXYZ(i,s.x,s.y,s.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new vn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){let s=t[n];dt.setFromBufferAttribute(s),this.morphTargetsRelative?(Qe.addVectors(this.boundingBox.min,dt.min),this.boundingBox.expandByPoint(Qe),Qe.addVectors(this.boundingBox.max,dt.max),this.boundingBox.expandByPoint(Qe)):(this.boundingBox.expandByPoint(dt.min),this.boundingBox.expandByPoint(dt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Oi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(e){let n=this.boundingSphere.center;if(dt.setFromBufferAttribute(e),t)for(let s=0,o=t.length;s<o;s++){let a=t[s];Ci.setFromBufferAttribute(a),this.morphTargetsRelative?(Qe.addVectors(dt.min,Ci.min),dt.expandByPoint(Qe),Qe.addVectors(dt.max,Ci.max),dt.expandByPoint(Qe)):(dt.expandByPoint(Ci.min),dt.expandByPoint(Ci.max))}dt.getCenter(n);let i=0;for(let s=0,o=e.count;s<o;s++)Qe.fromBufferAttribute(e,s),i=Math.max(i,n.distanceToSquared(Qe));if(t)for(let s=0,o=t.length;s<o;s++){let a=t[s],c=this.morphTargetsRelative;for(let l=0,u=a.count;l<u;l++)Qe.fromBufferAttribute(a,l),c&&(si.fromBufferAttribute(e,l),Qe.add(si)),i=Math.max(i,n.distanceToSquared(Qe))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,i=t.normal,s=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Be(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],c=[];for(let S=0;S<n.count;S++)a[S]=new D,c[S]=new D;let l=new D,u=new D,h=new D,p=new J,f=new J,d=new J,m=new D,v=new D;function g(S,w,T){l.fromBufferAttribute(n,S),u.fromBufferAttribute(n,w),h.fromBufferAttribute(n,T),p.fromBufferAttribute(s,S),f.fromBufferAttribute(s,w),d.fromBufferAttribute(s,T),u.sub(l),h.sub(l),f.sub(p),d.sub(p);let E=1/(f.x*d.y-d.x*f.y);isFinite(E)&&(m.copy(u).multiplyScalar(d.y).addScaledVector(h,-f.y).multiplyScalar(E),v.copy(h).multiplyScalar(f.x).addScaledVector(u,-d.x).multiplyScalar(E),a[S].add(m),a[w].add(m),a[T].add(m),c[S].add(v),c[w].add(v),c[T].add(v))}let y=this.groups;y.length===0&&(y=[{start:0,count:e.count}]);for(let S=0,w=y.length;S<w;++S){let T=y[S],E=T.start,I=T.count;for(let R=E,C=E+I;R<C;R+=3)g(e.getX(R+0),e.getX(R+1),e.getX(R+2))}let x=new D,M=new D,_=new D,b=new D;function A(S){_.fromBufferAttribute(i,S),b.copy(_);let w=a[S];x.copy(w),x.sub(_.multiplyScalar(_.dot(w))).normalize(),M.crossVectors(b,w);let E=M.dot(c[S])<0?-1:1;o.setXYZW(S,x.x,x.y,x.z,E)}for(let S=0,w=y.length;S<w;++S){let T=y[S],E=T.start,I=T.count;for(let R=E,C=E+I;R<C;R+=3)A(e.getX(R+0)),A(e.getX(R+1)),A(e.getX(R+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Be(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let p=0,f=n.count;p<f;p++)n.setXYZ(p,0,0,0);let i=new D,s=new D,o=new D,a=new D,c=new D,l=new D,u=new D,h=new D;if(e)for(let p=0,f=e.count;p<f;p+=3){let d=e.getX(p+0),m=e.getX(p+1),v=e.getX(p+2);i.fromBufferAttribute(t,d),s.fromBufferAttribute(t,m),o.fromBufferAttribute(t,v),u.subVectors(o,s),h.subVectors(i,s),u.cross(h),a.fromBufferAttribute(n,d),c.fromBufferAttribute(n,m),l.fromBufferAttribute(n,v),a.add(u),c.add(u),l.add(u),n.setXYZ(d,a.x,a.y,a.z),n.setXYZ(m,c.x,c.y,c.z),n.setXYZ(v,l.x,l.y,l.z)}else for(let p=0,f=t.count;p<f;p+=3)i.fromBufferAttribute(t,p+0),s.fromBufferAttribute(t,p+1),o.fromBufferAttribute(t,p+2),u.subVectors(o,s),h.subVectors(i,s),u.cross(h),n.setXYZ(p+0,u.x,u.y,u.z),n.setXYZ(p+1,u.x,u.y,u.z),n.setXYZ(p+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Qe.fromBufferAttribute(e,t),Qe.normalize(),e.setXYZ(t,Qe.x,Qe.y,Qe.z)}toNonIndexed(){function e(a,c){let l=a.array,u=a.itemSize,h=a.normalized,p=new l.constructor(c.length*u),f=0,d=0;for(let m=0,v=c.length;m<v;m++){a.isInterleavedBufferAttribute?f=c[m]*a.data.stride+a.offset:f=c[m]*u;for(let g=0;g<u;g++)p[d++]=l[f++]}return new Be(p,u,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new r,n=this.index.array,i=this.attributes;for(let a in i){let c=i[a],l=e(c,n);t.setAttribute(a,l)}let s=this.morphAttributes;for(let a in s){let c=[],l=s[a];for(let u=0,h=l.length;u<h;u++){let p=l[u],f=e(p,n);c.push(f)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let i={},s=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],u=[];for(let h=0,p=l.length;h<p;h++){let f=l[h];u.push(f.toJSON(e.data))}u.length>0&&(i[c]=u,s=!0)}s&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let i=e.attributes;for(let l in i){let u=i[l];this.setAttribute(l,u.clone(t))}let s=e.morphAttributes;for(let l in s){let u=[],h=s[l];for(let p=0,f=h.length;p<f;p++)u.push(h[p].clone(t));this.morphAttributes[l]=u}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let l=0,u=o.length;l<u;l++){let h=o[l];this.addGroup(h.start,h.count,h.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ua=new pt,Dn=new Bn,Ar=new Oi,Da=new D,Er=new D,Cr=new D,Rr=new D,zs=new D,Ir=new D,La=new D,Pr=new D,de=class extends Lt{constructor(e=new Ne,t=new Vi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=i.length;s<o;s++){let a=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}getVertexPosition(e,t){let n=this.geometry,i=n.attributes.position,s=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(i,e);let a=this.morphTargetInfluences;if(s&&a){Ir.set(0,0,0);for(let c=0,l=s.length;c<l;c++){let u=a[c],h=s[c];u!==0&&(zs.fromBufferAttribute(h,e),o?Ir.addScaledVector(zs,u):Ir.addScaledVector(zs.sub(t),u))}t.add(Ir)}return t}raycast(e,t){let n=this.geometry,i=this.material,s=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ar.copy(n.boundingSphere),Ar.applyMatrix4(s),Dn.copy(e.ray).recast(e.near),!(Ar.containsPoint(Dn.origin)===!1&&(Dn.intersectSphere(Ar,Da)===null||Dn.origin.distanceToSquared(Da)>(e.far-e.near)**2))&&(Ua.copy(s).invert(),Dn.copy(e.ray).applyMatrix4(Ua),!(n.boundingBox!==null&&Dn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Dn)))}_computeIntersections(e,t,n){let i,s=this.geometry,o=this.material,a=s.index,c=s.attributes.position,l=s.attributes.uv,u=s.attributes.uv1,h=s.attributes.normal,p=s.groups,f=s.drawRange;if(a!==null)if(Array.isArray(o))for(let d=0,m=p.length;d<m;d++){let v=p[d],g=o[v.materialIndex],y=Math.max(v.start,f.start),x=Math.min(a.count,Math.min(v.start+v.count,f.start+f.count));for(let M=y,_=x;M<_;M+=3){let b=a.getX(M),A=a.getX(M+1),S=a.getX(M+2);i=Ur(this,g,e,n,l,u,h,b,A,S),i&&(i.faceIndex=Math.floor(M/3),i.face.materialIndex=v.materialIndex,t.push(i))}}else{let d=Math.max(0,f.start),m=Math.min(a.count,f.start+f.count);for(let v=d,g=m;v<g;v+=3){let y=a.getX(v),x=a.getX(v+1),M=a.getX(v+2);i=Ur(this,o,e,n,l,u,h,y,x,M),i&&(i.faceIndex=Math.floor(v/3),t.push(i))}}else if(c!==void 0)if(Array.isArray(o))for(let d=0,m=p.length;d<m;d++){let v=p[d],g=o[v.materialIndex],y=Math.max(v.start,f.start),x=Math.min(c.count,Math.min(v.start+v.count,f.start+f.count));for(let M=y,_=x;M<_;M+=3){let b=M,A=M+1,S=M+2;i=Ur(this,g,e,n,l,u,h,b,A,S),i&&(i.faceIndex=Math.floor(M/3),i.face.materialIndex=v.materialIndex,t.push(i))}}else{let d=Math.max(0,f.start),m=Math.min(c.count,f.start+f.count);for(let v=d,g=m;v<g;v+=3){let y=v,x=v+1,M=v+2;i=Ur(this,o,e,n,l,u,h,y,x,M),i&&(i.faceIndex=Math.floor(v/3),t.push(i))}}}};function Zl(r,e,t,n,i,s,o,a){let c;if(e.side===lo?c=n.intersectTriangle(o,s,i,!0,a):c=n.intersectTriangle(i,s,o,e.side===Fi,a),c===null)return null;Pr.copy(a),Pr.applyMatrix4(r.matrixWorld);let l=t.ray.origin.distanceTo(Pr);return l<t.near||l>t.far?null:{distance:l,point:Pr.clone(),object:r}}function Ur(r,e,t,n,i,s,o,a,c,l){r.getVertexPosition(a,Er),r.getVertexPosition(c,Cr),r.getVertexPosition(l,Rr);let u=Zl(r,e,t,n,Er,Cr,Rr,La);if(u){let h=new D;zt.getBarycoord(La,Er,Cr,Rr,h),i&&(u.uv=zt.getInterpolatedAttribute(i,a,c,l,h,new J)),s&&(u.uv1=zt.getInterpolatedAttribute(s,a,c,l,h,new J)),o&&(u.normal=zt.getInterpolatedAttribute(o,a,c,l,h,new D),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let p={a,b:c,c:l,normal:new D,materialIndex:0};zt.getNormal(Er,Cr,Rr,p.normal),u.face=p,u.barycoord=h}return u}var ct=class r extends Ne{constructor(e=1,t=1,n=1,i=1,s=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:s,depthSegments:o};let a=this;i=Math.floor(i),s=Math.floor(s),o=Math.floor(o);let c=[],l=[],u=[],h=[],p=0,f=0;d("z","y","x",-1,-1,n,t,e,o,s,0),d("z","y","x",1,-1,n,t,-e,o,s,1),d("x","z","y",1,1,e,n,t,i,o,2),d("x","z","y",1,-1,e,n,-t,i,o,3),d("x","y","z",1,-1,e,t,n,i,s,4),d("x","y","z",-1,-1,e,t,-n,i,s,5),this.setIndex(c),this.setAttribute("position",new te(l,3)),this.setAttribute("normal",new te(u,3)),this.setAttribute("uv",new te(h,2));function d(m,v,g,y,x,M,_,b,A,S,w){let T=M/A,E=_/S,I=M/2,R=_/2,C=b/2,U=A+1,P=S+1,L=0,V=0,F=new D;for(let O=0;O<P;O++){let B=O*E-R;for(let z=0;z<U;z++){let N=z*T-I;F[m]=N*y,F[v]=B*x,F[g]=C,l.push(F.x,F.y,F.z),F[m]=0,F[v]=0,F[g]=b>0?1:-1,u.push(F.x,F.y,F.z),h.push(z/A),h.push(1-O/S),L+=1}}for(let O=0;O<S;O++)for(let B=0;B<A;B++){let z=p+B+U*O,N=p+B+U*(O+1),H=p+(B+1)+U*(O+1),q=p+(B+1)+U*O;c.push(z,N,q),c.push(N,H,q),V+=6}a.addGroup(f,V,w),f+=V,p+=L}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Za(r){let e={};for(let t in r){e[t]={};for(let n in r[t]){let i=r[t][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone():Array.isArray(i)?e[t][n]=i.slice():e[t][n]=i}}return e}function lt(r){let e={};for(let t=0;t<r.length;t++){let n=Za(r[t]);for(let i in n)e[i]=n[i]}return e}var Ze=class extends Lt{constructor(){super(),this.isGroup=!0,this.type="Group"}};var xn=class r extends Ne{constructor(e=1,t=1,n=1,i=32,s=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:i,heightSegments:s,openEnded:o,thetaStart:a,thetaLength:c};let l=this;i=Math.floor(i),s=Math.floor(s);let u=[],h=[],p=[],f=[],d=0,m=[],v=n/2,g=0;y(),o===!1&&(e>0&&x(!0),t>0&&x(!1)),this.setIndex(u),this.setAttribute("position",new te(h,3)),this.setAttribute("normal",new te(p,3)),this.setAttribute("uv",new te(f,2));function y(){let M=new D,_=new D,b=0,A=(t-e)/n;for(let S=0;S<=s;S++){let w=[],T=S/s,E=T*(t-e)+e;for(let I=0;I<=i;I++){let R=I/i,C=R*c+a,U=Math.sin(C),P=Math.cos(C);_.x=E*U,_.y=-T*n+v,_.z=E*P,h.push(_.x,_.y,_.z),M.set(U,A,P).normalize(),p.push(M.x,M.y,M.z),f.push(R,1-T),w.push(d++)}m.push(w)}for(let S=0;S<i;S++)for(let w=0;w<s;w++){let T=m[w][S],E=m[w+1][S],I=m[w+1][S+1],R=m[w][S+1];(e>0||w!==0)&&(u.push(T,E,R),b+=3),(t>0||w!==s-1)&&(u.push(E,I,R),b+=3)}l.addGroup(g,b,0),g+=b}function x(M){let _=d,b=new J,A=new D,S=0,w=M===!0?e:t,T=M===!0?1:-1;for(let I=1;I<=i;I++)h.push(0,v*T,0),p.push(0,T,0),f.push(.5,.5),d++;let E=d;for(let I=0;I<=i;I++){let C=I/i*c+a,U=Math.cos(C),P=Math.sin(C);A.x=w*P,A.y=v*T,A.z=w*U,h.push(A.x,A.y,A.z),p.push(0,T,0),b.x=U*.5+.5,b.y=P*.5*T+.5,f.push(b.x,b.y),d++}for(let I=0;I<i;I++){let R=_+I,C=E+I;M===!0?u.push(C,C+1,R):u.push(C+1,C,R),S+=3}l.addGroup(g,S,M===!0?1:2),g+=S}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var mt=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,i=this.getPoint(0),s=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),s+=n.distanceTo(i),t.push(s),i=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),i=0,s=n.length,o;t?o=t:o=e*n[s-1];let a=0,c=s-1,l;for(;a<=c;)if(i=Math.floor(a+(c-a)/2),l=n[i]-o,l<0)a=i+1;else if(l>0)c=i-1;else{c=i;break}if(i=c,n[i]===o)return i/(s-1);let u=n[i],p=n[i+1]-u,f=(o-u)/p;return(i+f)/(s-1)}getTangent(e,t){let i=e-1e-4,s=e+1e-4;i<0&&(i=0),s>1&&(s=1);let o=this.getPoint(i),a=this.getPoint(s),c=t||(o.isVector2?new J:new D);return c.copy(a).sub(o).normalize(),c}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new D,i=[],s=[],o=[],a=new D,c=new pt;for(let f=0;f<=e;f++){let d=f/e;i[f]=this.getTangentAt(d,new D)}s[0]=new D,o[0]=new D;let l=Number.MAX_VALUE,u=Math.abs(i[0].x),h=Math.abs(i[0].y),p=Math.abs(i[0].z);u<=l&&(l=u,n.set(1,0,0)),h<=l&&(l=h,n.set(0,1,0)),p<=l&&n.set(0,0,1),a.crossVectors(i[0],n).normalize(),s[0].crossVectors(i[0],a),o[0].crossVectors(i[0],s[0]);for(let f=1;f<=e;f++){if(s[f]=s[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(i[f-1],i[f]),a.length()>Number.EPSILON){a.normalize();let d=Math.acos(xe(i[f-1].dot(i[f]),-1,1));s[f].applyMatrix4(c.makeRotationAxis(a,d))}o[f].crossVectors(i[f],s[f])}if(t===!0){let f=Math.acos(xe(s[0].dot(s[e]),-1,1));f/=e,i[0].dot(a.crossVectors(s[0],s[e]))>0&&(f=-f);for(let d=1;d<=e;d++)s[d].applyMatrix4(c.makeRotationAxis(i[d],f*d)),o[d].crossVectors(i[d],s[d])}return{tangents:i,normals:s,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},ui=class extends mt{constructor(e=0,t=0,n=1,i=1,s=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=i,this.aStartAngle=s,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(e,t=new J){let n=t,i=Math.PI*2,s=this.aEndAngle-this.aStartAngle,o=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=i;for(;s>i;)s-=i;s<Number.EPSILON&&(o?s=0:s=i),this.aClockwise===!0&&!o&&(s===i?s=-i:s=s-i);let a=this.aStartAngle+e*s,c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let u=Math.cos(this.aRotation),h=Math.sin(this.aRotation),p=c-this.aX,f=l-this.aY;c=p*u-f*h+this.aX,l=p*h+f*u+this.aY}return n.set(c,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Wr=class extends ui{constructor(e,t,n,i,s,o){super(e,t,n,n,i,s,o),this.isArcCurve=!0,this.type="ArcCurve"}};function Mo(){let r=0,e=0,t=0,n=0;function i(s,o,a,c){r=s,e=a,t=-3*s+3*o-2*a-c,n=2*s-2*o+a+c}return{initCatmullRom:function(s,o,a,c,l){i(o,a,l*(a-s),l*(c-o))},initNonuniformCatmullRom:function(s,o,a,c,l,u,h){let p=(o-s)/l-(a-s)/(l+u)+(a-o)/u,f=(a-o)/u-(c-o)/(u+h)+(c-a)/h;p*=u,f*=u,i(o,a,p,f)},calc:function(s){let o=s*s,a=o*s;return r+e*s+t*o+n*a}}}var Dr=new D,ks=new Mo,Vs=new Mo,Gs=new Mo,Xr=class extends mt{constructor(e=[],t=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=i}getPoint(e,t=new D){let n=t,i=this.points,s=i.length,o=(s-(this.closed?0:1))*e,a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/s)+1)*s:c===0&&a===s-1&&(a=s-2,c=1);let l,u;this.closed||a>0?l=i[(a-1)%s]:(Dr.subVectors(i[0],i[1]).add(i[0]),l=Dr);let h=i[a%s],p=i[(a+1)%s];if(this.closed||a+2<s?u=i[(a+2)%s]:(Dr.subVectors(i[s-1],i[s-2]).add(i[s-1]),u=Dr),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,d=Math.pow(l.distanceToSquared(h),f),m=Math.pow(h.distanceToSquared(p),f),v=Math.pow(p.distanceToSquared(u),f);m<1e-4&&(m=1),d<1e-4&&(d=m),v<1e-4&&(v=m),ks.initNonuniformCatmullRom(l.x,h.x,p.x,u.x,d,m,v),Vs.initNonuniformCatmullRom(l.y,h.y,p.y,u.y,d,m,v),Gs.initNonuniformCatmullRom(l.z,h.z,p.z,u.z,d,m,v)}else this.curveType==="catmullrom"&&(ks.initCatmullRom(l.x,h.x,p.x,u.x,this.tension),Vs.initCatmullRom(l.y,h.y,p.y,u.y,this.tension),Gs.initCatmullRom(l.z,h.z,p.z,u.z,this.tension));return n.set(ks.calc(c),Vs.calc(c),Gs.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new D().fromArray(i))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Fa(r,e,t,n,i){let s=(n-e)*.5,o=(i-t)*.5,a=r*r,c=r*a;return(2*t-2*n+s+o)*c+(-3*t+3*n-2*s-o)*a+s*r+t}function $l(r,e){let t=1-r;return t*t*e}function Jl(r,e){return 2*(1-r)*r*e}function Kl(r,e){return r*r*e}function Di(r,e,t,n){return $l(r,e)+Jl(r,t)+Kl(r,n)}function jl(r,e){let t=1-r;return t*t*t*e}function Ql(r,e){let t=1-r;return 3*t*t*r*e}function eu(r,e){return 3*(1-r)*r*r*e}function tu(r,e){return r*r*r*e}function Li(r,e,t,n,i){return jl(r,e)+Ql(r,t)+eu(r,n)+tu(r,i)}var Xi=class extends mt{constructor(e=new J,t=new J,n=new J,i=new J){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new J){let n=t,i=this.v0,s=this.v1,o=this.v2,a=this.v3;return n.set(Li(e,i.x,s.x,o.x,a.x),Li(e,i.y,s.y,o.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},qr=class extends mt{constructor(e=new D,t=new D,n=new D,i=new D){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new D){let n=t,i=this.v0,s=this.v1,o=this.v2,a=this.v3;return n.set(Li(e,i.x,s.x,o.x,a.x),Li(e,i.y,s.y,o.y,a.y),Li(e,i.z,s.z,o.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},qi=class extends mt{constructor(e=new J,t=new J){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new J){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new J){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Yr=class extends mt{constructor(e=new D,t=new D){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new D){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new D){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Yi=class extends mt{constructor(e=new J,t=new J,n=new J){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new J){let n=t,i=this.v0,s=this.v1,o=this.v2;return n.set(Di(e,i.x,s.x,o.x),Di(e,i.y,s.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Zr=class extends mt{constructor(e=new D,t=new D,n=new D){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new D){let n=t,i=this.v0,s=this.v1,o=this.v2;return n.set(Di(e,i.x,s.x,o.x),Di(e,i.y,s.y,o.y),Di(e,i.z,s.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Zi=class extends mt{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new J){let n=t,i=this.points,s=(i.length-1)*e,o=Math.floor(s),a=s-o,c=i[o===0?o:o-1],l=i[o],u=i[o>i.length-2?i.length-1:o+1],h=i[o>i.length-3?i.length-1:o+2];return n.set(Fa(a,c.x,l.x,u.x,h.x),Fa(a,c.y,l.y,u.y,h.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new J().fromArray(i))}return this}},io=Object.freeze({__proto__:null,ArcCurve:Wr,CatmullRomCurve3:Xr,CubicBezierCurve:Xi,CubicBezierCurve3:qr,EllipseCurve:ui,LineCurve:qi,LineCurve3:Yr,QuadraticBezierCurve:Yi,QuadraticBezierCurve3:Zr,SplineCurve:Zi}),$r=class extends mt{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new io[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),i=this.getCurveLengths(),s=0;for(;s<i.length;){if(i[s]>=n){let o=i[s]-n,a=this.curves[s],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,t)}s++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,i=this.curves.length;n<i;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let i=0,s=this.curves;i<s.length;i++){let o=s[i],a=o.isEllipseCurve?e*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?e*o.points.length:e,c=o.getPoints(a);for(let l=0;l<c.length;l++){let u=c[l];n&&n.equals(u)||(t.push(u),n=u)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let i=e.curves[t];this.curves.push(i.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let i=this.curves[t];e.curves.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let i=e.curves[t];this.curves.push(new io[i.type]().fromJSON(i))}return this}},zn=class extends $r{constructor(e){super(),this.type="Path",this.currentPoint=new J,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new qi(this.currentPoint.clone(),new J(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,i){let s=new Yi(this.currentPoint.clone(),new J(e,t),new J(n,i));return this.curves.push(s),this.currentPoint.set(n,i),this}bezierCurveTo(e,t,n,i,s,o){let a=new Xi(this.currentPoint.clone(),new J(e,t),new J(n,i),new J(s,o));return this.curves.push(a),this.currentPoint.set(s,o),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new Zi(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,i,s,o){let a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(e+a,t+c,n,i,s,o),this}absarc(e,t,n,i,s,o){return this.absellipse(e,t,n,n,i,s,o),this}ellipse(e,t,n,i,s,o,a,c){let l=this.currentPoint.x,u=this.currentPoint.y;return this.absellipse(e+l,t+u,n,i,s,o,a,c),this}absellipse(e,t,n,i,s,o,a,c){let l=new ui(e,t,n,i,s,o,a,c);if(this.curves.length>0){let h=l.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(l);let u=l.getPoint(1);return this.currentPoint.copy(u),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},Qt=class extends zn{constructor(e){super(e),this.uuid=Gn(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,i=this.holes.length;n<i;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let i=e.holes[t];this.holes.push(i.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let i=this.holes[t];e.holes.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let i=e.holes[t];this.holes.push(new zn().fromJSON(i))}return this}};function nu(r,e,t=2){let n=e&&e.length,i=n?e[0]*t:r.length,s=$a(r,0,i,t,!0),o=[];if(!s||s.next===s.prev)return o;let a,c,l;if(n&&(s=au(r,e,s,t)),r.length>80*t){a=1/0,c=1/0;let u=-1/0,h=-1/0;for(let p=t;p<i;p+=t){let f=r[p],d=r[p+1];f<a&&(a=f),d<c&&(c=d),f>u&&(u=f),d>h&&(h=d)}l=Math.max(u-a,h-c),l=l!==0?32767/l:0}return $i(s,o,t,a,c,l,0),o}function $a(r,e,t,n,i){let s;if(i===xu(r,e,t,n)>0)for(let o=e;o<t;o+=n)s=Na(o/n|0,r[o],r[o+1],s);else for(let o=t-n;o>=e;o-=n)s=Na(o/n|0,r[o],r[o+1],s);return s&&hi(s,s.next)&&(Ki(s),s=s.next),s}function kn(r,e){if(!r)return r;e||(e=r);let t=r,n;do if(n=!1,!t.steiner&&(hi(t,t.next)||We(t.prev,t,t.next)===0)){if(Ki(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function $i(r,e,t,n,i,s,o){if(!r)return;!o&&s&&fu(r,n,i,s);let a=r;for(;r.prev!==r.next;){let c=r.prev,l=r.next;if(s?ru(r,n,i,s):iu(r)){e.push(c.i,r.i,l.i),Ki(r),r=l.next,a=l.next;continue}if(r=l,r===a){o?o===1?(r=su(kn(r),e),$i(r,e,t,n,i,s,2)):o===2&&ou(r,e,t,n,i,s):$i(kn(r),e,t,n,i,s,1);break}}}function iu(r){let e=r.prev,t=r,n=r.next;if(We(e,t,n)>=0)return!1;let i=e.x,s=t.x,o=n.x,a=e.y,c=t.y,l=n.y,u=Math.min(i,s,o),h=Math.min(a,c,l),p=Math.max(i,s,o),f=Math.max(a,c,l),d=n.next;for(;d!==e;){if(d.x>=u&&d.x<=p&&d.y>=h&&d.y<=f&&Pi(i,a,s,c,o,l,d.x,d.y)&&We(d.prev,d,d.next)>=0)return!1;d=d.next}return!0}function ru(r,e,t,n){let i=r.prev,s=r,o=r.next;if(We(i,s,o)>=0)return!1;let a=i.x,c=s.x,l=o.x,u=i.y,h=s.y,p=o.y,f=Math.min(a,c,l),d=Math.min(u,h,p),m=Math.max(a,c,l),v=Math.max(u,h,p),g=ro(f,d,e,t,n),y=ro(m,v,e,t,n),x=r.prevZ,M=r.nextZ;for(;x&&x.z>=g&&M&&M.z<=y;){if(x.x>=f&&x.x<=m&&x.y>=d&&x.y<=v&&x!==i&&x!==o&&Pi(a,u,c,h,l,p,x.x,x.y)&&We(x.prev,x,x.next)>=0||(x=x.prevZ,M.x>=f&&M.x<=m&&M.y>=d&&M.y<=v&&M!==i&&M!==o&&Pi(a,u,c,h,l,p,M.x,M.y)&&We(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;x&&x.z>=g;){if(x.x>=f&&x.x<=m&&x.y>=d&&x.y<=v&&x!==i&&x!==o&&Pi(a,u,c,h,l,p,x.x,x.y)&&We(x.prev,x,x.next)>=0)return!1;x=x.prevZ}for(;M&&M.z<=y;){if(M.x>=f&&M.x<=m&&M.y>=d&&M.y<=v&&M!==i&&M!==o&&Pi(a,u,c,h,l,p,M.x,M.y)&&We(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function su(r,e){let t=r;do{let n=t.prev,i=t.next.next;!hi(n,i)&&Ka(n,t,t.next,i)&&Ji(n,i)&&Ji(i,n)&&(e.push(n.i,t.i,i.i),Ki(t),Ki(t.next),t=r=i),t=t.next}while(t!==r);return kn(t)}function ou(r,e,t,n,i,s){let o=r;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&mu(o,a)){let c=ja(o,a);o=kn(o,o.next),c=kn(c,c.next),$i(o,e,t,n,i,s,0),$i(c,e,t,n,i,s,0);return}a=a.next}o=o.next}while(o!==r)}function au(r,e,t,n){let i=[];for(let s=0,o=e.length;s<o;s++){let a=e[s]*n,c=s<o-1?e[s+1]*n:r.length,l=$a(r,a,c,n,!1);l===l.next&&(l.steiner=!0),i.push(pu(l))}i.sort(cu);for(let s=0;s<i.length;s++)t=lu(i[s],t);return t}function cu(r,e){let t=r.x-e.x;if(t===0&&(t=r.y-e.y,t===0)){let n=(r.next.y-r.y)/(r.next.x-r.x),i=(e.next.y-e.y)/(e.next.x-e.x);t=n-i}return t}function lu(r,e){let t=uu(r,e);if(!t)return e;let n=ja(t,r);return kn(n,n.next),kn(t,t.next)}function uu(r,e){let t=e,n=r.x,i=r.y,s=-1/0,o;if(hi(r,t))return t;do{if(hi(r,t.next))return t.next;if(i<=t.y&&i>=t.next.y&&t.next.y!==t.y){let h=t.x+(i-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(h<=n&&h>s&&(s=h,o=t.x<t.next.x?t:t.next,h===n))return o}t=t.next}while(t!==e);if(!o)return null;let a=o,c=o.x,l=o.y,u=1/0;t=o;do{if(n>=t.x&&t.x>=c&&n!==t.x&&Ja(i<l?n:s,i,c,l,i<l?s:n,i,t.x,t.y)){let h=Math.abs(i-t.y)/(n-t.x);Ji(t,r)&&(h<u||h===u&&(t.x>o.x||t.x===o.x&&hu(o,t)))&&(o=t,u=h)}t=t.next}while(t!==a);return o}function hu(r,e){return We(r.prev,r,e.prev)<0&&We(e.next,r,r.next)<0}function fu(r,e,t,n){let i=r;do i.z===0&&(i.z=ro(i.x,i.y,e,t,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==r);i.prevZ.nextZ=null,i.prevZ=null,du(i)}function du(r){let e,t=1;do{let n=r,i;r=null;let s=null;for(e=0;n;){e++;let o=n,a=0;for(let l=0;l<t&&(a++,o=o.nextZ,!!o);l++);let c=t;for(;a>0||c>0&&o;)a!==0&&(c===0||!o||n.z<=o.z)?(i=n,n=n.nextZ,a--):(i=o,o=o.nextZ,c--),s?s.nextZ=i:r=i,i.prevZ=s,s=i;n=o}s.nextZ=null,t*=2}while(e>1);return r}function ro(r,e,t,n,i){return r=(r-t)*i|0,e=(e-n)*i|0,r=(r|r<<8)&16711935,r=(r|r<<4)&252645135,r=(r|r<<2)&858993459,r=(r|r<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,r|e<<1}function pu(r){let e=r,t=r;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==r);return t}function Ja(r,e,t,n,i,s,o,a){return(i-o)*(e-a)>=(r-o)*(s-a)&&(r-o)*(n-a)>=(t-o)*(e-a)&&(t-o)*(s-a)>=(i-o)*(n-a)}function Pi(r,e,t,n,i,s,o,a){return!(r===o&&e===a)&&Ja(r,e,t,n,i,s,o,a)}function mu(r,e){return r.next.i!==e.i&&r.prev.i!==e.i&&!gu(r,e)&&(Ji(r,e)&&Ji(e,r)&&vu(r,e)&&(We(r.prev,r,e.prev)||We(r,e.prev,e))||hi(r,e)&&We(r.prev,r,r.next)>0&&We(e.prev,e,e.next)>0)}function We(r,e,t){return(e.y-r.y)*(t.x-e.x)-(e.x-r.x)*(t.y-e.y)}function hi(r,e){return r.x===e.x&&r.y===e.y}function Ka(r,e,t,n){let i=Fr(We(r,e,t)),s=Fr(We(r,e,n)),o=Fr(We(t,n,r)),a=Fr(We(t,n,e));return!!(i!==s&&o!==a||i===0&&Lr(r,t,e)||s===0&&Lr(r,n,e)||o===0&&Lr(t,r,n)||a===0&&Lr(t,e,n))}function Lr(r,e,t){return e.x<=Math.max(r.x,t.x)&&e.x>=Math.min(r.x,t.x)&&e.y<=Math.max(r.y,t.y)&&e.y>=Math.min(r.y,t.y)}function Fr(r){return r>0?1:r<0?-1:0}function gu(r,e){let t=r;do{if(t.i!==r.i&&t.next.i!==r.i&&t.i!==e.i&&t.next.i!==e.i&&Ka(t,t.next,r,e))return!0;t=t.next}while(t!==r);return!1}function Ji(r,e){return We(r.prev,r,r.next)<0?We(r,e,r.next)>=0&&We(r,r.prev,e)>=0:We(r,e,r.prev)<0||We(r,r.next,e)<0}function vu(r,e){let t=r,n=!1,i=(r.x+e.x)/2,s=(r.y+e.y)/2;do t.y>s!=t.next.y>s&&t.next.y!==t.y&&i<(t.next.x-t.x)*(s-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==r);return n}function ja(r,e){let t=so(r.i,r.x,r.y),n=so(e.i,e.x,e.y),i=r.next,s=e.prev;return r.next=e,e.prev=r,t.next=i,i.prev=t,n.next=t,t.prev=n,s.next=n,n.prev=s,n}function Na(r,e,t,n){let i=so(r,e,t);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function Ki(r){r.next.prev=r.prev,r.prev.next=r.next,r.prevZ&&(r.prevZ.nextZ=r.nextZ),r.nextZ&&(r.nextZ.prevZ=r.prevZ)}function so(r,e,t){return{i:r,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function xu(r,e,t,n){let i=0;for(let s=e,o=t-n;s<t;s+=n)i+=(r[o]-r[s])*(r[s+1]+r[o+1]),o=s;return i}var oo=class{static triangulate(e,t,n=2){return nu(e,t,n)}},Fn=class r{static area(e){let t=e.length,n=0;for(let i=t-1,s=0;s<t;i=s++)n+=e[i].x*e[s].y-e[s].x*e[i].y;return n*.5}static isClockWise(e){return r.area(e)<0}static triangulateShape(e,t){let n=[],i=[],s=[];Ba(e),Oa(n,e);let o=e.length;t.forEach(Ba);for(let c=0;c<t.length;c++)i.push(o),o+=t[c].length,Oa(n,t[c]);let a=oo.triangulate(n,i);for(let c=0;c<a.length;c+=3)s.push(a.slice(c,c+3));return s}};function Ba(r){let e=r.length;e>2&&r[e-1].equals(r[0])&&r.pop()}function Oa(r,e){for(let t=0;t<e.length;t++)r.push(e[t].x),r.push(e[t].y)}var en=class r extends Ne{constructor(e=new Qt([new J(.5,.5),new J(-.5,.5),new J(-.5,-.5),new J(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,i=[],s=[];for(let a=0,c=e.length;a<c;a++){let l=e[a];o(l)}this.setAttribute("position",new te(i,3)),this.setAttribute("uv",new te(s,2)),this.computeVertexNormals();function o(a){let c=[],l=t.curveSegments!==void 0?t.curveSegments:12,u=t.steps!==void 0?t.steps:1,h=t.depth!==void 0?t.depth:1,p=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,d=t.bevelSize!==void 0?t.bevelSize:f-.1,m=t.bevelOffset!==void 0?t.bevelOffset:0,v=t.bevelSegments!==void 0?t.bevelSegments:3,g=t.extrudePath,y=t.UVGenerator!==void 0?t.UVGenerator:yu,x,M=!1,_,b,A,S;g&&(x=g.getSpacedPoints(u),M=!0,p=!1,_=g.computeFrenetFrames(u,!1),b=new D,A=new D,S=new D),p||(v=0,f=0,d=0,m=0);let w=a.extractPoints(l),T=w.shape,E=w.holes;if(!Fn.isClockWise(T)){T=T.reverse();for(let k=0,W=E.length;k<W;k++){let G=E[k];Fn.isClockWise(G)&&(E[k]=G.reverse())}}function R(k){let G=10000000000000001e-36,Q=k[0];for(let $=1;$<=k.length;$++){let ue=$%k.length,oe=k[ue],_e=oe.x-Q.x,ie=oe.y-Q.y,fe=_e*_e+ie*ie,ce=Math.max(Math.abs(oe.x),Math.abs(oe.y),Math.abs(Q.x),Math.abs(Q.y)),Ie=G*ce*ce;if(fe<=Ie){k.splice(ue,1),$--;continue}Q=oe}}R(T),E.forEach(R);let C=E.length,U=T;for(let k=0;k<C;k++){let W=E[k];T=T.concat(W)}function P(k,W,G){return W||console.error("THREE.ExtrudeGeometry: vec does not exist"),k.clone().addScaledVector(W,G)}let L=T.length;function V(k,W,G){let Q,$,ue,oe=k.x-W.x,_e=k.y-W.y,ie=G.x-k.x,fe=G.y-k.y,ce=oe*oe+_e*_e,Ie=oe*fe-_e*ie;if(Math.abs(Ie)>Number.EPSILON){let ze=Math.sqrt(ce),ve=Math.sqrt(ie*ie+fe*fe),le=W.x-_e/ze,ae=W.y+oe/ze,Ce=G.x-fe/ve,we=G.y+ie/ve,Ge=((Ce-le)*fe-(we-ae)*ie)/(oe*fe-_e*ie);Q=le+oe*Ge-k.x,$=ae+_e*Ge-k.y;let he=Q*Q+$*$;if(he<=2)return new J(Q,$);ue=Math.sqrt(he/2)}else{let ze=!1;oe>Number.EPSILON?ie>Number.EPSILON&&(ze=!0):oe<-Number.EPSILON?ie<-Number.EPSILON&&(ze=!0):Math.sign(_e)===Math.sign(fe)&&(ze=!0),ze?(Q=-_e,$=oe,ue=Math.sqrt(ce)):(Q=oe,$=_e,ue=Math.sqrt(ce/2))}return new J(Q/ue,$/ue)}let F=[];for(let k=0,W=U.length,G=W-1,Q=k+1;k<W;k++,G++,Q++)G===W&&(G=0),Q===W&&(Q=0),F[k]=V(U[k],U[G],U[Q]);let O=[],B,z=F.concat();for(let k=0,W=C;k<W;k++){let G=E[k];B=[];for(let Q=0,$=G.length,ue=$-1,oe=Q+1;Q<$;Q++,ue++,oe++)ue===$&&(ue=0),oe===$&&(oe=0),B[Q]=V(G[Q],G[ue],G[oe]);O.push(B),z=z.concat(B)}let N;if(v===0)N=Fn.triangulateShape(U,E);else{let k=[],W=[];for(let G=0;G<v;G++){let Q=G/v,$=f*Math.cos(Q*Math.PI/2),ue=d*Math.sin(Q*Math.PI/2)+m;for(let oe=0,_e=U.length;oe<_e;oe++){let ie=P(U[oe],F[oe],ue);ne(ie.x,ie.y,-$),Q===0&&k.push(ie)}for(let oe=0,_e=C;oe<_e;oe++){let ie=E[oe];B=O[oe];let fe=[];for(let ce=0,Ie=ie.length;ce<Ie;ce++){let ze=P(ie[ce],B[ce],ue);ne(ze.x,ze.y,-$),Q===0&&fe.push(ze)}Q===0&&W.push(fe)}}N=Fn.triangulateShape(k,W)}let H=N.length,q=d+m;for(let k=0;k<L;k++){let W=p?P(T[k],z[k],q):T[k];M?(A.copy(_.normals[0]).multiplyScalar(W.x),b.copy(_.binormals[0]).multiplyScalar(W.y),S.copy(x[0]).add(A).add(b),ne(S.x,S.y,S.z)):ne(W.x,W.y,0)}for(let k=1;k<=u;k++)for(let W=0;W<L;W++){let G=p?P(T[W],z[W],q):T[W];M?(A.copy(_.normals[k]).multiplyScalar(G.x),b.copy(_.binormals[k]).multiplyScalar(G.y),S.copy(x[k]).add(A).add(b),ne(S.x,S.y,S.z)):ne(G.x,G.y,h/u*k)}for(let k=v-1;k>=0;k--){let W=k/v,G=f*Math.cos(W*Math.PI/2),Q=d*Math.sin(W*Math.PI/2)+m;for(let $=0,ue=U.length;$<ue;$++){let oe=P(U[$],F[$],Q);ne(oe.x,oe.y,h+G)}for(let $=0,ue=E.length;$<ue;$++){let oe=E[$];B=O[$];for(let _e=0,ie=oe.length;_e<ie;_e++){let fe=P(oe[_e],B[_e],Q);M?ne(fe.x,fe.y+x[u-1].y,x[u-1].x+G):ne(fe.x,fe.y,h+G)}}}se(),Y();function se(){let k=i.length/3;if(p){let W=0,G=L*W;for(let Q=0;Q<H;Q++){let $=N[Q];ge($[2]+G,$[1]+G,$[0]+G)}W=u+v*2,G=L*W;for(let Q=0;Q<H;Q++){let $=N[Q];ge($[0]+G,$[1]+G,$[2]+G)}}else{for(let W=0;W<H;W++){let G=N[W];ge(G[2],G[1],G[0])}for(let W=0;W<H;W++){let G=N[W];ge(G[0]+L*u,G[1]+L*u,G[2]+L*u)}}n.addGroup(k,i.length/3-k,0)}function Y(){let k=i.length/3,W=0;re(U,W),W+=U.length;for(let G=0,Q=E.length;G<Q;G++){let $=E[G];re($,W),W+=$.length}n.addGroup(k,i.length/3-k,1)}function re(k,W){let G=k.length;for(;--G>=0;){let Q=G,$=G-1;$<0&&($=k.length-1);for(let ue=0,oe=u+v*2;ue<oe;ue++){let _e=L*ue,ie=L*(ue+1),fe=W+Q+_e,ce=W+$+_e,Ie=W+$+ie,ze=W+Q+ie;Le(fe,ce,Ie,ze)}}}function ne(k,W,G){c.push(k),c.push(W),c.push(G)}function ge(k,W,G){me(k),me(W),me(G);let Q=i.length/3,$=y.generateTopUV(n,i,Q-3,Q-2,Q-1);Ae($[0]),Ae($[1]),Ae($[2])}function Le(k,W,G,Q){me(k),me(W),me(Q),me(W),me(G),me(Q);let $=i.length/3,ue=y.generateSideWallUV(n,i,$-6,$-3,$-2,$-1);Ae(ue[0]),Ae(ue[1]),Ae(ue[3]),Ae(ue[1]),Ae(ue[2]),Ae(ue[3])}function me(k){i.push(c[k*3+0]),i.push(c[k*3+1]),i.push(c[k*3+2])}function Ae(k){s.push(k.x),s.push(k.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return _u(t,n,e)}static fromJSON(e,t){let n=[];for(let s=0,o=e.shapes.length;s<o;s++){let a=t[e.shapes[s]];n.push(a)}let i=e.options.extrudePath;return i!==void 0&&(e.options.extrudePath=new io[i.type]().fromJSON(i)),new r(n,e.options)}},yu={generateTopUV:function(r,e,t,n,i){let s=e[t*3],o=e[t*3+1],a=e[n*3],c=e[n*3+1],l=e[i*3],u=e[i*3+1];return[new J(s,o),new J(a,c),new J(l,u)]},generateSideWallUV:function(r,e,t,n,i,s){let o=e[t*3],a=e[t*3+1],c=e[t*3+2],l=e[n*3],u=e[n*3+1],h=e[n*3+2],p=e[i*3],f=e[i*3+1],d=e[i*3+2],m=e[s*3],v=e[s*3+1],g=e[s*3+2];return Math.abs(a-u)<Math.abs(o-l)?[new J(o,1-c),new J(l,1-h),new J(p,1-d),new J(m,1-g)]:[new J(a,1-c),new J(u,1-h),new J(f,1-d),new J(v,1-g)]}};function _u(r,e,t){if(t.shapes=[],Array.isArray(r))for(let n=0,i=r.length;n<i;n++){let s=r[n];t.shapes.push(s.uuid)}else t.shapes.push(r.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var tn=class r extends Ne{constructor(e=[new J(0,-.5),new J(.5,0),new J(0,.5)],t=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:i},t=Math.floor(t),i=xe(i,0,Math.PI*2);let s=[],o=[],a=[],c=[],l=[],u=1/t,h=new D,p=new J,f=new D,d=new D,m=new D,v=0,g=0;for(let y=0;y<=e.length-1;y++)switch(y){case 0:v=e[y+1].x-e[y].x,g=e[y+1].y-e[y].y,f.x=g*1,f.y=-v,f.z=g*0,m.copy(f),f.normalize(),c.push(f.x,f.y,f.z);break;case e.length-1:c.push(m.x,m.y,m.z);break;default:v=e[y+1].x-e[y].x,g=e[y+1].y-e[y].y,f.x=g*1,f.y=-v,f.z=g*0,d.copy(f),f.x+=m.x,f.y+=m.y,f.z+=m.z,f.normalize(),c.push(f.x,f.y,f.z),m.copy(d)}for(let y=0;y<=t;y++){let x=n+y*u*i,M=Math.sin(x),_=Math.cos(x);for(let b=0;b<=e.length-1;b++){h.x=e[b].x*M,h.y=e[b].y,h.z=e[b].x*_,o.push(h.x,h.y,h.z),p.x=y/t,p.y=b/(e.length-1),a.push(p.x,p.y);let A=c[3*b+0]*M,S=c[3*b+1],w=c[3*b+0]*_;l.push(A,S,w)}}for(let y=0;y<t;y++)for(let x=0;x<e.length-1;x++){let M=x+y*e.length,_=M,b=M+e.length,A=M+e.length+1,S=M+1;s.push(_,b,S),s.push(A,S,b)}this.setIndex(s),this.setAttribute("position",new te(o,3)),this.setAttribute("uv",new te(a,2)),this.setAttribute("normal",new te(l,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.points,e.segments,e.phiStart,e.phiLength)}};var yn=class r extends Ne{constructor(e=1,t=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};let s=e/2,o=t/2,a=Math.floor(n),c=Math.floor(i),l=a+1,u=c+1,h=e/a,p=t/c,f=[],d=[],m=[],v=[];for(let g=0;g<u;g++){let y=g*p-o;for(let x=0;x<l;x++){let M=x*h-s;d.push(M,-y,0),m.push(0,0,1),v.push(x/a),v.push(1-g/c)}}for(let g=0;g<c;g++)for(let y=0;y<a;y++){let x=y+l*g,M=y+l*(g+1),_=y+1+l*(g+1),b=y+1+l*g;f.push(x,M,b),f.push(M,_,b)}this.setIndex(f),this.setAttribute("position",new te(d,3)),this.setAttribute("normal",new te(m,3)),this.setAttribute("uv",new te(v,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.width,e.height,e.widthSegments,e.heightSegments)}};var fi=class r extends Ne{constructor(e=1,t=32,n=16,i=0,s=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:i,phiLength:s,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(o+a,Math.PI),l=0,u=[],h=new D,p=new D,f=[],d=[],m=[],v=[];for(let g=0;g<=n;g++){let y=[],x=g/n,M=0;g===0&&o===0?M=.5/t:g===n&&c===Math.PI&&(M=-.5/t);for(let _=0;_<=t;_++){let b=_/t;h.x=-e*Math.cos(i+b*s)*Math.sin(o+x*a),h.y=e*Math.cos(o+x*a),h.z=e*Math.sin(i+b*s)*Math.sin(o+x*a),d.push(h.x,h.y,h.z),p.copy(h).normalize(),m.push(p.x,p.y,p.z),v.push(b+M,1-x),y.push(l++)}u.push(y)}for(let g=0;g<n;g++)for(let y=0;y<t;y++){let x=u[g][y+1],M=u[g][y],_=u[g+1][y],b=u[g+1][y+1];(g!==0||o>0)&&f.push(x,M,b),(g!==n-1||c<Math.PI)&&f.push(M,_,b)}this.setIndex(f),this.setAttribute("position",new te(d,3)),this.setAttribute("normal",new te(m,3)),this.setAttribute("uv",new te(v,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var ji=class r extends Ne{constructor(e=1,t=.4,n=12,i=48,s=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:i,arc:s},n=Math.floor(n),i=Math.floor(i);let o=[],a=[],c=[],l=[],u=new D,h=new D,p=new D;for(let f=0;f<=n;f++)for(let d=0;d<=i;d++){let m=d/i*s,v=f/n*Math.PI*2;h.x=(e+t*Math.cos(v))*Math.cos(m),h.y=(e+t*Math.cos(v))*Math.sin(m),h.z=t*Math.sin(v),a.push(h.x,h.y,h.z),u.x=e*Math.cos(m),u.y=e*Math.sin(m),p.subVectors(h,u).normalize(),c.push(p.x,p.y,p.z),l.push(d/i),l.push(f/n)}for(let f=1;f<=n;f++)for(let d=1;d<=i;d++){let m=(i+1)*f+d-1,v=(i+1)*(f-1)+d-1,g=(i+1)*(f-1)+d,y=(i+1)*f+d;o.push(m,v,y),o.push(v,g,y)}this.setIndex(o),this.setAttribute("position",new te(a,3)),this.setAttribute("normal",new te(c,3)),this.setAttribute("uv",new te(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var kt=class extends ki{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new pe(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new pe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Wa,this.normalScale=new J(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new On,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Qi=class extends kt{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new J(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return xe(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new pe(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new pe(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new pe(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};function Nr(r,e){return!r||r.constructor===e?r:typeof e.BYTES_PER_ELEMENT=="number"?new e(r):Array.prototype.slice.call(r)}function bu(r){return ArrayBuffer.isView(r)&&!(r instanceof DataView)}var Vn=class{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,i=t[n],s=t[n-1];n:{e:{let o;t:{i:if(!(e<i)){for(let a=n+2;;){if(i===void 0){if(e<s)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(s=i,i=t[++n],e<i)break e}o=t.length;break t}if(!(e>=s)){let a=t[1];e<a&&(n=2,s=a);for(let c=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(i=s,s=t[--n-1],e>=s)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(i=t[n],s=t[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=e*i;for(let o=0;o!==i;++o)t[o]=n[s+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Jr=class extends Vn{constructor(e,t,n,i){super(e,t,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ys,endingEnd:Ys}}intervalChanged_(e,t,n){let i=this.parameterPositions,s=e-2,o=e+1,a=i[s],c=i[o];if(a===void 0)switch(this.getSettings_().endingStart){case Zs:s=e,a=2*t-n;break;case $s:s=i.length-2,a=t+i[s]-i[s+1];break;default:s=e,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Zs:o=e,c=2*n-t;break;case $s:o=1,c=n+i[1]-i[0];break;default:o=e-1,c=t}let l=(n-t)*.5,u=this.valueSize;this._weightPrev=l/(t-a),this._weightNext=l/(c-n),this._offsetPrev=s*u,this._offsetNext=o*u}interpolate_(e,t,n,i){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,u=this._offsetPrev,h=this._offsetNext,p=this._weightPrev,f=this._weightNext,d=(n-t)/(i-t),m=d*d,v=m*d,g=-p*v+2*p*m-p*d,y=(1+p)*v+(-1.5-2*p)*m+(-.5+p)*d+1,x=(-1-f)*v+(1.5+f)*m+.5*d,M=f*v-f*m;for(let _=0;_!==a;++_)s[_]=g*o[u+_]+y*o[l+_]+x*o[c+_]+M*o[h+_];return s}},Kr=class extends Vn{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,u=(n-t)/(i-t),h=1-u;for(let p=0;p!==a;++p)s[p]=o[l+p]*h+o[c+p]*u;return s}},jr=class extends Vn{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}},gt=class{constructor(e,t,n,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Nr(t,this.TimeBufferType),this.values=Nr(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Nr(e.times,Array),values:Nr(e.values,Array)};let i=e.getInterpolation();i!==e.DefaultInterpolation&&(n.interpolation=i)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new jr(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Kr(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Jr(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Bi:t=this.InterpolantFactoryMethodDiscrete;break;case zr:t=this.InterpolantFactoryMethodLinear;break;case Br:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Bi;case this.InterpolantFactoryMethodLinear:return zr;case this.InterpolantFactoryMethodSmooth:return Br}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e}return this}trim(e,t){let n=this.times,i=n.length,s=0,o=i-1;for(;s!==i&&n[s]<e;)++s;for(;o!==-1&&n[o]>t;)--o;if(++o,s!==0||o!==i){s>=o&&(o=Math.max(o,1),s=o-1);let a=this.getValueSize();this.times=n.slice(s,o),this.values=this.values.slice(s*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,i=this.values,s=n.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==s;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),e=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,o),e=!1;break}o=c}if(i!==void 0&&bu(i))for(let a=0,c=i.length;a!==c;++a){let l=i[a];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===Br,s=e.length-1,o=1;for(let a=1;a<s;++a){let c=!1,l=e[a],u=e[a+1];if(l!==u&&(a!==1||l!==e[0]))if(i)c=!0;else{let h=a*n,p=h-n,f=h+n;for(let d=0;d!==n;++d){let m=t[h+d];if(m!==t[p+d]||m!==t[f+d]){c=!0;break}}}if(c){if(a!==o){e[o]=e[a];let h=a*n,p=o*n;for(let f=0;f!==n;++f)t[p+f]=t[h+f]}++o}}if(s>0){e[o]=e[s];for(let a=s*n,c=o*n,l=0;l!==n;++l)t[c+l]=t[a+l];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,i=new n(this.name,e,t);return i.createInterpolant=this.createInterpolant,i}};gt.prototype.ValueTypeName="";gt.prototype.TimeBufferType=Float32Array;gt.prototype.ValueBufferType=Float32Array;gt.prototype.DefaultInterpolation=zr;var _n=class extends gt{constructor(e,t,n){super(e,t,n)}};_n.prototype.ValueTypeName="bool";_n.prototype.ValueBufferType=Array;_n.prototype.DefaultInterpolation=Bi;_n.prototype.InterpolantFactoryMethodLinear=void 0;_n.prototype.InterpolantFactoryMethodSmooth=void 0;var Qr=class extends gt{constructor(e,t,n,i){super(e,t,n,i)}};Qr.prototype.ValueTypeName="color";var es=class extends gt{constructor(e,t,n,i){super(e,t,n,i)}};es.prototype.ValueTypeName="number";var ts=class extends Vn{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-t)/(i-t),l=e*a;for(let u=l+a;l!==u;l+=4)jt.slerpFlat(s,0,o,l-a,o,l,c);return s}},er=class extends gt{constructor(e,t,n,i){super(e,t,n,i)}InterpolantFactoryMethodLinear(e){return new ts(this.times,this.values,this.getValueSize(),e)}};er.prototype.ValueTypeName="quaternion";er.prototype.InterpolantFactoryMethodSmooth=void 0;var bn=class extends gt{constructor(e,t,n){super(e,t,n)}};bn.prototype.ValueTypeName="string";bn.prototype.ValueBufferType=Array;bn.prototype.DefaultInterpolation=Bi;bn.prototype.InterpolantFactoryMethodLinear=void 0;bn.prototype.InterpolantFactoryMethodSmooth=void 0;var ns=class extends gt{constructor(e,t,n,i){super(e,t,n,i)}};ns.prototype.ValueTypeName="vector";var di=class{constructor(e,t,n){let i=this,s=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.abortController=new AbortController,this.itemStart=function(u){a++,s===!1&&i.onStart!==void 0&&i.onStart(u,o,a),s=!0},this.itemEnd=function(u){o++,i.onProgress!==void 0&&i.onProgress(u,o,a),o===a&&(s=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(u){i.onError!==void 0&&i.onError(u)},this.resolveURL=function(u){return c?c(u):u},this.setURLModifier=function(u){return c=u,this},this.addHandler=function(u,h){return l.push(u,h),this},this.removeHandler=function(u){let h=l.indexOf(u);return h!==-1&&l.splice(h,2),this},this.getHandler=function(u){for(let h=0,p=l.length;h<p;h+=2){let f=l[h],d=l[h+1];if(f.global&&(f.lastIndex=0),f.test(u))return d}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},Qa=new di,is=class{constructor(e){this.manager=e!==void 0?e:Qa,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(i,s){n.load(e,i,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};is.DEFAULT_MATERIAL_NAME="__DEFAULT";var So="\\[\\]\\.:\\/",Mu=new RegExp("["+So+"]","g"),wo="[^"+So+"]",Su="[^"+So.replace("\\.","")+"]",wu=/((?:WC+[\/:])*)/.source.replace("WC",wo),Tu=/(WCOD+)?/.source.replace("WCOD",Su),Au=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",wo),Eu=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",wo),Cu=new RegExp("^"+wu+Tu+Au+Eu+"$"),Ru=["material","materials","bones","map"],ao=class{constructor(e,t,n){let i=n||ke.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=n.length;i!==s;++i)n[i].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},ke=class r{constructor(e,t,n){this.path=t,this.parsedPath=n||r.parseTrackName(t),this.node=r.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new r.Composite(e,t,n):new r(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Mu,"")}static parseTrackName(e){let t=Cu.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let s=n.nodeName.substring(i+1);Ru.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(s){for(let o=0;o<s.length;o++){let a=s[o];if(a.name===t||a.uuid===t)return a;let c=n(a.children);if(c)return c}return null},i=n(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)e[t++]=n[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,i=t.propertyName,s=t.propertyIndex;if(e||(e=r.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===l){l=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let o=e[i];if(o===void 0){let l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+i+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=s}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ke.Composite=ao;ke.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ke.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ke.prototype.GetterByBindingType=[ke.prototype._getValue_direct,ke.prototype._getValue_array,ke.prototype._getValue_arrayElement,ke.prototype._getValue_toArray];ke.prototype.SetterByBindingTypeAndVersioning=[[ke.prototype._setValue_direct,ke.prototype._setValue_direct_setNeedsUpdate,ke.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ke.prototype._setValue_array,ke.prototype._setValue_array_setNeedsUpdate,ke.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ke.prototype._setValue_arrayElement,ke.prototype._setValue_arrayElement_setNeedsUpdate,ke.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ke.prototype._setValue_fromArray,ke.prototype._setValue_fromArray_setNeedsUpdate,ke.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Lp=new Float32Array(1);var za=new pt,tr=class{constructor(e,t,n=0,i=1/0){this.ray=new Bn(e,t),this.near=n,this.far=i,this.camera=null,this.layers=new zi,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return za.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(za),this}intersectObject(e,t=!0,n=[]){return co(e,this,n,t),n.sort(ka),n}intersectObjects(e,t=!0,n=[]){for(let i=0,s=e.length;i<s;i++)co(e[i],this,n,t);return n.sort(ka),n}};function ka(r,e){return r.distance-e.distance}function co(r,e,t,n){let i=!0;if(r.layers.test(e.layers)&&r.raycast(e,t)===!1&&(i=!1),i===!0&&n===!0){let s=r.children;for(let o=0,a=s.length;o<a;o++)co(s[o],e,t,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");var zu=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,ku=`#ifdef USE_ALPHAHASH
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
#endif`,Vu=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Gu=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Hu=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Wu=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Xu=`#ifdef USE_AOMAP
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
#endif`,qu=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Yu=`#ifdef USE_BATCHING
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
#endif`,Zu=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,$u=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Ju=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Ku=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,ju=`#ifdef USE_IRIDESCENCE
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
#endif`,Qu=`#ifdef USE_BUMPMAP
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
#endif`,eh=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,th=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,nh=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,ih=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,rh=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,sh=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,oh=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,ah=`#if defined( USE_COLOR_ALPHA )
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
#endif`,ch=`#define PI 3.141592653589793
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
} // validated`,lh=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,uh=`vec3 transformedNormal = objectNormal;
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
#endif`,hh=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,fh=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,dh=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,ph=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,mh="gl_FragColor = linearToOutputTexel( gl_FragColor );",gh=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,vh=`#ifdef USE_ENVMAP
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
#endif`,xh=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,yh=`#ifdef USE_ENVMAP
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
#endif`,_h=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,bh=`#ifdef USE_ENVMAP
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
#endif`,Mh=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Sh=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,wh=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Th=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Ah=`#ifdef USE_GRADIENTMAP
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
}`,Eh=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Ch=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Rh=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ih=`uniform bool receiveShadow;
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
#endif`,Ph=`#ifdef USE_ENVMAP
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
#endif`,Uh=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Dh=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Lh=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Fh=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Nh=`PhysicalMaterial material;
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
#endif`,Bh=`struct PhysicalMaterial {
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
}`,Oh=`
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
#endif`,zh=`#if defined( RE_IndirectDiffuse )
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
#endif`,kh=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Vh=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Gh=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Hh=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Wh=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Xh=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,qh=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Yh=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Zh=`#if defined( USE_POINTS_UV )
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
#endif`,$h=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Jh=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Kh=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,jh=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Qh=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ef=`#ifdef USE_MORPHTARGETS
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
#endif`,tf=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,nf=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,rf=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,sf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,of=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,af=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,cf=`#ifdef USE_NORMALMAP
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
#endif`,lf=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,uf=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,hf=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,ff=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,df=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,pf=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,mf=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,gf=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,vf=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,xf=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,yf=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,_f=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,bf=`#if NUM_SPOT_LIGHT_COORDS > 0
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
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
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
#endif`,Mf=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Sf=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,wf=`float getShadowMask() {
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
}`,Tf=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Af=`#ifdef USE_SKINNING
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
#endif`,Ef=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Cf=`#ifdef USE_SKINNING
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
#endif`,Rf=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,If=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Pf=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Uf=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Df=`#ifdef USE_TRANSMISSION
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
#endif`,Lf=`#ifdef USE_TRANSMISSION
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
#endif`,Ff=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Nf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Bf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Of=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,zf=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,kf=`uniform sampler2D t2D;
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
}`,Vf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Gf=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Hf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Wf=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Xf=`#include <common>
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
}`,qf=`#if DEPTH_PACKING == 3200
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
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Yf=`#define DISTANCE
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
}`,Zf=`#define DISTANCE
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
}`,$f=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Jf=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Kf=`uniform float scale;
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
}`,jf=`uniform vec3 diffuse;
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
}`,Qf=`#include <common>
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
}`,ed=`uniform vec3 diffuse;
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
}`,td=`#define LAMBERT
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
}`,nd=`#define LAMBERT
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
}`,id=`#define MATCAP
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
}`,rd=`#define MATCAP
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
}`,sd=`#define NORMAL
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
}`,od=`#define NORMAL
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
}`,ad=`#define PHONG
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
}`,cd=`#define PHONG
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
}`,ld=`#define STANDARD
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
}`,ud=`#define STANDARD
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
}`,hd=`#define TOON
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
}`,fd=`#define TOON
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
}`,dd=`uniform float size;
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
}`,pd=`uniform vec3 diffuse;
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
}`,md=`#include <common>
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
}`,gd=`uniform vec3 color;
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
}`,vd=`uniform float rotation;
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
}`,xd=`uniform vec3 diffuse;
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
}`,Te={alphahash_fragment:zu,alphahash_pars_fragment:ku,alphamap_fragment:Vu,alphamap_pars_fragment:Gu,alphatest_fragment:Hu,alphatest_pars_fragment:Wu,aomap_fragment:Xu,aomap_pars_fragment:qu,batching_pars_vertex:Yu,batching_vertex:Zu,begin_vertex:$u,beginnormal_vertex:Ju,bsdfs:Ku,iridescence_fragment:ju,bumpmap_pars_fragment:Qu,clipping_planes_fragment:eh,clipping_planes_pars_fragment:th,clipping_planes_pars_vertex:nh,clipping_planes_vertex:ih,color_fragment:rh,color_pars_fragment:sh,color_pars_vertex:oh,color_vertex:ah,common:ch,cube_uv_reflection_fragment:lh,defaultnormal_vertex:uh,displacementmap_pars_vertex:hh,displacementmap_vertex:fh,emissivemap_fragment:dh,emissivemap_pars_fragment:ph,colorspace_fragment:mh,colorspace_pars_fragment:gh,envmap_fragment:vh,envmap_common_pars_fragment:xh,envmap_pars_fragment:yh,envmap_pars_vertex:_h,envmap_physical_pars_fragment:Ph,envmap_vertex:bh,fog_vertex:Mh,fog_pars_vertex:Sh,fog_fragment:wh,fog_pars_fragment:Th,gradientmap_pars_fragment:Ah,lightmap_pars_fragment:Eh,lights_lambert_fragment:Ch,lights_lambert_pars_fragment:Rh,lights_pars_begin:Ih,lights_toon_fragment:Uh,lights_toon_pars_fragment:Dh,lights_phong_fragment:Lh,lights_phong_pars_fragment:Fh,lights_physical_fragment:Nh,lights_physical_pars_fragment:Bh,lights_fragment_begin:Oh,lights_fragment_maps:zh,lights_fragment_end:kh,logdepthbuf_fragment:Vh,logdepthbuf_pars_fragment:Gh,logdepthbuf_pars_vertex:Hh,logdepthbuf_vertex:Wh,map_fragment:Xh,map_pars_fragment:qh,map_particle_fragment:Yh,map_particle_pars_fragment:Zh,metalnessmap_fragment:$h,metalnessmap_pars_fragment:Jh,morphinstance_vertex:Kh,morphcolor_vertex:jh,morphnormal_vertex:Qh,morphtarget_pars_vertex:ef,morphtarget_vertex:tf,normal_fragment_begin:nf,normal_fragment_maps:rf,normal_pars_fragment:sf,normal_pars_vertex:of,normal_vertex:af,normalmap_pars_fragment:cf,clearcoat_normal_fragment_begin:lf,clearcoat_normal_fragment_maps:uf,clearcoat_pars_fragment:hf,iridescence_pars_fragment:ff,opaque_fragment:df,packing:pf,premultiplied_alpha_fragment:mf,project_vertex:gf,dithering_fragment:vf,dithering_pars_fragment:xf,roughnessmap_fragment:yf,roughnessmap_pars_fragment:_f,shadowmap_pars_fragment:bf,shadowmap_pars_vertex:Mf,shadowmap_vertex:Sf,shadowmask_pars_fragment:wf,skinbase_vertex:Tf,skinning_pars_vertex:Af,skinning_vertex:Ef,skinnormal_vertex:Cf,specularmap_fragment:Rf,specularmap_pars_fragment:If,tonemapping_fragment:Pf,tonemapping_pars_fragment:Uf,transmission_fragment:Df,transmission_pars_fragment:Lf,uv_pars_fragment:Ff,uv_pars_vertex:Nf,uv_vertex:Bf,worldpos_vertex:Of,background_vert:zf,background_frag:kf,backgroundCube_vert:Vf,backgroundCube_frag:Gf,cube_vert:Hf,cube_frag:Wf,depth_vert:Xf,depth_frag:qf,distanceRGBA_vert:Yf,distanceRGBA_frag:Zf,equirect_vert:$f,equirect_frag:Jf,linedashed_vert:Kf,linedashed_frag:jf,meshbasic_vert:Qf,meshbasic_frag:ed,meshlambert_vert:td,meshlambert_frag:nd,meshmatcap_vert:id,meshmatcap_frag:rd,meshnormal_vert:sd,meshnormal_frag:od,meshphong_vert:ad,meshphong_frag:cd,meshphysical_vert:ld,meshphysical_frag:ud,meshtoon_vert:hd,meshtoon_frag:fd,points_vert:dd,points_frag:pd,shadow_vert:md,shadow_frag:gd,sprite_vert:vd,sprite_frag:xd},j={common:{diffuse:{value:new pe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Se},alphaMap:{value:null},alphaMapTransform:{value:new Se},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Se}},envmap:{envMap:{value:null},envMapRotation:{value:new Se},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Se}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Se}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Se},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Se},normalScale:{value:new J(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Se},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Se}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Se}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Se}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new pe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new pe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Se},alphaTest:{value:0},uvTransform:{value:new Se}},sprite:{diffuse:{value:new pe(16777215)},opacity:{value:1},center:{value:new J(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Se},alphaMap:{value:null},alphaMapTransform:{value:new Se},alphaTest:{value:0}}},ec={basic:{uniforms:lt([j.common,j.specularmap,j.envmap,j.aomap,j.lightmap,j.fog]),vertexShader:Te.meshbasic_vert,fragmentShader:Te.meshbasic_frag},lambert:{uniforms:lt([j.common,j.specularmap,j.envmap,j.aomap,j.lightmap,j.emissivemap,j.bumpmap,j.normalmap,j.displacementmap,j.fog,j.lights,{emissive:{value:new pe(0)}}]),vertexShader:Te.meshlambert_vert,fragmentShader:Te.meshlambert_frag},phong:{uniforms:lt([j.common,j.specularmap,j.envmap,j.aomap,j.lightmap,j.emissivemap,j.bumpmap,j.normalmap,j.displacementmap,j.fog,j.lights,{emissive:{value:new pe(0)},specular:{value:new pe(1118481)},shininess:{value:30}}]),vertexShader:Te.meshphong_vert,fragmentShader:Te.meshphong_frag},standard:{uniforms:lt([j.common,j.envmap,j.aomap,j.lightmap,j.emissivemap,j.bumpmap,j.normalmap,j.displacementmap,j.roughnessmap,j.metalnessmap,j.fog,j.lights,{emissive:{value:new pe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Te.meshphysical_vert,fragmentShader:Te.meshphysical_frag},toon:{uniforms:lt([j.common,j.aomap,j.lightmap,j.emissivemap,j.bumpmap,j.normalmap,j.displacementmap,j.gradientmap,j.fog,j.lights,{emissive:{value:new pe(0)}}]),vertexShader:Te.meshtoon_vert,fragmentShader:Te.meshtoon_frag},matcap:{uniforms:lt([j.common,j.bumpmap,j.normalmap,j.displacementmap,j.fog,{matcap:{value:null}}]),vertexShader:Te.meshmatcap_vert,fragmentShader:Te.meshmatcap_frag},points:{uniforms:lt([j.points,j.fog]),vertexShader:Te.points_vert,fragmentShader:Te.points_frag},dashed:{uniforms:lt([j.common,j.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Te.linedashed_vert,fragmentShader:Te.linedashed_frag},depth:{uniforms:lt([j.common,j.displacementmap]),vertexShader:Te.depth_vert,fragmentShader:Te.depth_frag},normal:{uniforms:lt([j.common,j.bumpmap,j.normalmap,j.displacementmap,{opacity:{value:1}}]),vertexShader:Te.meshnormal_vert,fragmentShader:Te.meshnormal_frag},sprite:{uniforms:lt([j.sprite,j.fog]),vertexShader:Te.sprite_vert,fragmentShader:Te.sprite_frag},background:{uniforms:{uvTransform:{value:new Se},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Te.background_vert,fragmentShader:Te.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Se}},vertexShader:Te.backgroundCube_vert,fragmentShader:Te.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Te.cube_vert,fragmentShader:Te.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Te.equirect_vert,fragmentShader:Te.equirect_frag},distanceRGBA:{uniforms:lt([j.common,j.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Te.distanceRGBA_vert,fragmentShader:Te.distanceRGBA_frag},shadow:{uniforms:lt([j.lights,j.fog,{color:{value:new pe(0)},opacity:{value:1}}]),vertexShader:Te.shadow_vert,fragmentShader:Te.shadow_frag}};ec.physical={uniforms:lt([ec.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Se},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Se},clearcoatNormalScale:{value:new J(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Se},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Se},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Se},sheen:{value:0},sheenColor:{value:new pe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Se},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Se},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Se},transmissionSamplerSize:{value:new J},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Se},attenuationDistance:{value:0},attenuationColor:{value:new pe(0)},specularColor:{value:new pe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Se},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Se},anisotropyVector:{value:new J},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Se}}]),vertexShader:Te.meshphysical_vert,fragmentShader:Te.meshphysical_frag};var Hn=(1+Math.sqrt(5))/2,mi=1/Hn,o1=[new D(-Hn,mi,0),new D(Hn,mi,0),new D(-mi,0,Hn),new D(mi,0,Hn),new D(0,Hn,-mi),new D(0,Hn,mi),new D(-1,1,-1),new D(1,1,-1),new D(-1,1,1),new D(1,1,1)];var a1=new Float32Array(16),c1=new Float32Array(9),l1=new Float32Array(4);var u1={[uo]:ho,[fo]:go,[po]:vo,[Ni]:mo,[ho]:uo,[go]:fo,[vo]:po,[mo]:Ni};var ic=new Set,To=new Map,gi={preview:!1,loaded:0,total:0,missing:[],prepared:0,expected:0};function rc(r,e){gi={...gi,preview:r<e,loaded:r,total:e,missing:Array.from(To.values())};for(let t of ic)t()}function Ao(r,e){gi={...gi,prepared:r,expected:e};for(let t of ic)t()}function nc(){rc(gi.loaded,gi.total)}async function Eo(r,e,t){let n=!1;for(;;){t?.throwIfAborted();try{return await e(n)}catch(i){if(typeof document>"u"&&!t)throw i;t?.throwIfAborted(),await new Promise(s=>{function o(){t?.removeEventListener("abort",o),To.delete(o),nc(),s()}To.set(o,r),t?.addEventListener("abort",o,{once:!0}),nc()}),n=!0}}}function yd(r,e){let t=Number(r.headers.get("x-stored")),n=Number(r.headers.get("x-bytes"));return r.headers.get("x-revision")===e.revision&&t>0&&t<=Date.now()&&Date.now()-t<2592e6&&n>0&&n<=14e6}async function _d(r){if(r.size>14e6||r.size===0)return;let e=r.stream().pipeThrough(new DecompressionStream("gzip")).getReader(),t=new Uint8Array(22937600),n=0;for(;;){let a=await e.read();if(a.done)break;if(n+a.value.length>22937600){await e.cancel();return}t.set(a.value,n),n+=a.value.length}if(n!==22937600)return;let i=0;function s(a){let c=i;return i+=a,t.buffer.slice(c,i)}return{yard:{size:1280,heights:new Float32Array(s(1638400*4)),burial:new Int16Array(s(1638400*2)),bytes:new Uint8Array(s(1638400*4)),soil:new Uint8Array(s(1638400*2))},toe:new Uint16Array(s(458752*2)),ripples:new Uint8Array(s(2359296))}}async function sc(r){try{let e=await caches.match(r.url,{cacheName:r.name});if(!e||!yd(e,r))return;let t=await e.blob();return t.size!==Number(e.headers.get("x-bytes"))?void 0:await _d(t)}catch{}}var bd;function oc(r,e=!1,t){return new Promise((n,i)=>{let s=new Image;function o(){s.onload=s.onerror=null,t?.removeEventListener("abort",a)}function a(){o(),s.removeAttribute("src"),i(t.reason)}if(t?.aborted){a();return}if(t?.addEventListener("abort",a,{once:!0}),s.crossOrigin="anonymous",s.onload=()=>{o(),n(s)},s.onerror=()=>{o(),i(new Error("Image unavailable"))},e&&!/^(blob|data):/.test(r)){let c=new URL(r,document.baseURI);c.searchParams.set("retry",String(Date.now())),r=c.href}s.src=r})}function ac(r,e){let t=bd?.slots.get(r);return t?(t.maps.push(e),e.source=t.source,t.source.data&&(e.needsUpdate=!0),!0):!1}var Wn=new di,Md=new Set,lc=!1,Ro=0;Wn.onStart=(r,e)=>{lc=!0,Ro=e,Ao(0,0)};Wn.onProgress=(r,e,t)=>Ao(e-Ro,t-Ro);Wn.onLoad=()=>{lc=!1;for(let r of Md)r()};async function Sd(r,e){Wn.itemStart(r);try{await Eo(r,e)}finally{Wn.itemEnd(r)}}function wd(r,e){return Sd(r,async t=>{e(await oc(Wn.resolveURL("./scenery/"+r),t))})}var cc=new Map,Co=new WeakMap,Td;function Xn(r,e){let t=new gn;if(t.colorSpace=at,t.anisotropy=8,typeof document>"u"||ac(r,t))return t;let n=e&&matchMedia("(pointer: coarse), (max-width: 900px)").matches?e:0,i=r+"@"+n,s=cc.get(i)?.deref();if(s){t.source=s;let c=Co.get(s);return c?c.push(t):t.needsUpdate=!0,t}let o=t.source,a=[t];return cc.set(i,new WeakRef(o)),Co.set(o,a),wd(r,c=>{if(o.data=c,n&&Math.max(c.width,c.height)>n){let l=n/Math.max(c.width,c.height),u=document.createElement("canvas");u.width=Math.round(c.width*l),u.height=Math.round(c.height*l);let h=u.getContext("2d");h&&(h.drawImage(c,0,0,u.width,u.height),o.data=u)}for(let l of a)l.needsUpdate=!0,Td?.(l);Co.delete(o)}),t}var vt=Uint8Array,vi=Uint16Array,Ad=Int32Array,uc=new vt([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),hc=new vt([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),Ed=new vt([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),fc=function(r,e){for(var t=new vi(31),n=0;n<31;++n)t[n]=e+=1<<r[n-1];for(var i=new Ad(t[30]),n=1;n<30;++n)for(var s=t[n];s<t[n+1];++s)i[s]=s-t[n]<<5|n;return{b:t,r:i}},dc=fc(uc,2),pc=dc.b,Cd=dc.r;pc[28]=258,Cd[258]=28;var mc=fc(hc,0),Rd=mc.b,M1=mc.r,Uo=new vi(32768);for(De=0;De<32768;++De)rn=(De&43690)>>1|(De&21845)<<1,rn=(rn&52428)>>2|(rn&13107)<<2,rn=(rn&61680)>>4|(rn&3855)<<4,Uo[De]=((rn&65280)>>8|(rn&255)<<8)>>1;var rn,De,ir=(function(r,e,t){for(var n=r.length,i=0,s=new vi(e);i<n;++i)r[i]&&++s[r[i]-1];var o=new vi(e);for(i=1;i<e;++i)o[i]=o[i-1]+s[i-1]<<1;var a;if(t){a=new vi(1<<e);var c=15-e;for(i=0;i<n;++i)if(r[i])for(var l=i<<4|r[i],u=e-r[i],h=o[r[i]-1]++<<u,p=h|(1<<u)-1;h<=p;++h)a[Uo[h]>>c]=l}else for(a=new vi(n),i=0;i<n;++i)r[i]&&(a[i]=Uo[o[r[i]-1]++]>>15-r[i]);return a}),rr=new vt(288);for(De=0;De<144;++De)rr[De]=8;var De;for(De=144;De<256;++De)rr[De]=9;var De;for(De=256;De<280;++De)rr[De]=7;var De;for(De=280;De<288;++De)rr[De]=8;var De,gc=new vt(32);for(De=0;De<32;++De)gc[De]=5;var De;var Id=ir(rr,9,1);var Pd=ir(gc,5,1),Io=function(r){for(var e=r[0],t=1;t<r.length;++t)r[t]>e&&(e=r[t]);return e},Ft=function(r,e,t){var n=e/8|0;return(r[n]|r[n+1]<<8)>>(e&7)&t},Po=function(r,e){var t=e/8|0;return(r[t]|r[t+1]<<8|r[t+2]<<16)>>(e&7)},Ud=function(r){return(r+7)/8|0},Dd=function(r,e,t){return(e==null||e<0)&&(e=0),(t==null||t>r.length)&&(t=r.length),new vt(r.subarray(e,t))};var Ld=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","extra field too long","date not in range 1980-2099","filename too long","stream finishing","invalid zip data"],Nt=function(r,e,t){var n=new Error(e||Ld[r]);if(n.code=r,Error.captureStackTrace&&Error.captureStackTrace(n,Nt),!t)throw n;return n},Fd=function(r,e,t,n){var i=r.length,s=n?n.length:0;if(!i||e.f&&!e.l)return t||new vt(0);var o=!t,a=o||e.i!=2,c=e.i;o&&(t=new vt(i*3));var l=function(Le){var me=t.length;if(Le>me){var Ae=new vt(Math.max(me*2,Le));Ae.set(t),t=Ae}},u=e.f||0,h=e.p||0,p=e.b||0,f=e.l,d=e.d,m=e.m,v=e.n,g=i*8;do{if(!f){u=Ft(r,h,1);var y=Ft(r,h+1,3);if(h+=3,y)if(y==1)f=Id,d=Pd,m=9,v=5;else if(y==2){var b=Ft(r,h,31)+257,A=Ft(r,h+10,15)+4,S=b+Ft(r,h+5,31)+1;h+=14;for(var w=new vt(S),T=new vt(19),E=0;E<A;++E)T[Ed[E]]=Ft(r,h+E*3,7);h+=A*3;for(var I=Io(T),R=(1<<I)-1,C=ir(T,I,1),E=0;E<S;){var U=C[Ft(r,h,R)];h+=U&15;var x=U>>4;if(x<16)w[E++]=x;else{var P=0,L=0;for(x==16?(L=3+Ft(r,h,3),h+=2,P=w[E-1]):x==17?(L=3+Ft(r,h,7),h+=3):x==18&&(L=11+Ft(r,h,127),h+=7);L--;)w[E++]=P}}var V=w.subarray(0,b),F=w.subarray(b);m=Io(V),v=Io(F),f=ir(V,m,1),d=ir(F,v,1)}else Nt(1);else{var x=Ud(h)+4,M=r[x-4]|r[x-3]<<8,_=x+M;if(_>i){c&&Nt(0);break}a&&l(p+M),t.set(r.subarray(x,_),p),e.b=p+=M,e.p=h=_*8,e.f=u;continue}if(h>g){c&&Nt(0);break}}a&&l(p+131072);for(var O=(1<<m)-1,B=(1<<v)-1,z=h;;z=h){var P=f[Po(r,h)&O],N=P>>4;if(h+=P&15,h>g){c&&Nt(0);break}if(P||Nt(2),N<256)t[p++]=N;else if(N==256){z=h,f=null;break}else{var H=N-254;if(N>264){var E=N-257,q=uc[E];H=Ft(r,h,(1<<q)-1)+pc[E],h+=q}var se=d[Po(r,h)&B],Y=se>>4;se||Nt(3),h+=se&15;var F=Rd[Y];if(Y>3){var q=hc[Y];F+=Po(r,h)&(1<<q)-1,h+=q}if(h>g){c&&Nt(0);break}a&&l(p+131072);var re=p+H;if(p<F){var ne=s-F,ge=Math.min(F,re);for(ne+p<0&&Nt(3);p<ge;++p)t[p]=n[ne+p]}for(;p<re;++p)t[p]=t[p-F]}}e.l=f,e.p=z,e.b=p,e.f=u,f&&(u=1,e.m=m,e.d=d,e.n=v)}while(!u);return p!=t.length&&o?Dd(t,0,p):t.subarray(0,p)};var Nd=new vt(0);var Bd=function(r){(r[0]!=31||r[1]!=139||r[2]!=8)&&Nt(6,"invalid gzip data");var e=r[3],t=10;e&4&&(t+=(r[10]|r[11]<<8)+2);for(var n=(e>>3&1)+(e>>4&1);n>0;n-=!r[t++]);return t+(e&2)},Od=function(r){var e=r.length;return(r[e-4]|r[e-3]<<8|r[e-2]<<16|r[e-1]<<24)>>>0};function vc(r,e){var t=Bd(r);return t+8>r.length&&Nt(6,"invalid gzip data"),Fd(r.subarray(t,-8),{i:2},e&&e.out||new vt(Od(r)),e&&e.dictionary)}var zd=typeof TextDecoder<"u"&&new TextDecoder,kd=0;try{zd.decode(Nd,{stream:!0}),kd=1}catch{}var Do=15*Math.PI/180,xc=61*Math.PI/180,wt=new D(Math.cos(Do)*Math.sin(xc),Math.sin(Do),Math.cos(Do)*Math.cos(xc));function ss(r){return Te.lights_fragment_begin.replace(/getDirectionalLightInfo\( directionalLight,[\s\S]+?(?=RE_Direct\( directLight,)/,e=>e.replace("getDirectionalLightInfo( directionalLight, directLight );",`getDirectionalLightInfo( directionalLight, directLight );
		liveSun=1.;`).replace("directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap","liveSun = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap")+`directLight.color *= ${r};
		`)}var Gd={origin:[-12800,-640,-3200],cell:[100,64,100],count:[144,40,250],columns:8,backScatter:[.46,.38,.23]};function os(r){let e=r.getAttribute("position"),t=r.getAttribute("normal"),n=r.index.array,i=new Float32Array(e.count*3);function s(l,u){let h=e.getX(u)-e.getX(l),p=e.getY(u)-e.getY(l),f=e.getZ(u)-e.getZ(l),d=3*l,m=3*u;i[d]+=h,i[d+1]+=p,i[d+2]+=f,i[m]+=h,i[m+1]+=p,i[m+2]+=f}for(let l=0;l<n.length;l+=6)s(n[l],n[l+1]),s(n[l+2],n[l+5]);let o=new Int8Array(4*e.count),a=new D,c=new D;for(let l=0;l<e.count;l++)c.fromBufferAttribute(t,l),a.fromArray(i,3*l).cross(c),a.lengthSq()<1e-10&&(Math.abs(c.z)<.9?a.set(0,0,1):a.set(0,1,0),a.cross(c)),a.normalize(),o[4*l]=Math.round(127*a.x),o[4*l+1]=Math.round(127*a.y),o[4*l+2]=Math.round(127*a.z),o[4*l+3]=127;r.setAttribute("tangent",new Hi(o,4,!0))}function yc(){let r=Xn("coast-marram-light.webp");r.colorSpace=nn,r.flipY=!1,r.generateMipmaps=!1,r.minFilter=r.magFilter=Mn;let{origin:e,cell:t,count:n,columns:i,backScatter:s}=Gd,o=Math.ceil(n[1]/i);function a(c,l=!1){c.onBeforeCompile=u=>{u.uniforms.marramLight={value:r},u.vertexShader=`
        uniform sampler2D marramLight;
        varying vec2 grassAccess;
        vec2 canopySlice(vec2 p, float y) {
          vec2 tile=vec2(mod(y,${i}.),floor(y/${i}.));
          vec2 size=vec2(${n[0]}.,${n[2]}.);
          return texture2D(marramLight,(tile*size+clamp(p,vec2(.5),size-.5))/(size*vec2(${i}.,${o}.))).rg;
        }
      `+u.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        vec3 g=((modelMatrix*vec4(position,1.)).xyz-vec3(${e}))/vec3(${t});
        float y=clamp(g.y-.5,0.,${n[1]-1}.);
        vec3 edge=min(g,vec3(${n})-g);
        float inside=smoothstep(0.,2.,min(min(edge.x,edge.y),edge.z));
        grassAccess=mix(vec2(1.),mix(canopySlice(g.xz,floor(y)),canopySlice(g.xz,ceil(y)),fract(y)),inside);
      `);let h=ss("min(liveSun, grassAccess.r)").replace("directLight.color *= min(liveSun, grassAccess.r);",`directLight.color *= min(liveSun, grassAccess.r); {
         vec3 throughLeaf=min(diffuseColor.rgb*vec3(${s}),max(vec3(0.),1.-diffuseColor.rgb));
         reflectedLight.directDiffuse += directLight.color * BRDF_Lambert(throughLeaf)
           * max(0.,-dot(geometryNormal,directLight.direction)); }`);u.fragmentShader=`varying vec2 grassAccess;
`+u.fragmentShader.replace("#include <lights_fragment_begin>",`float liveSun=1.;
`+h).replace("#include <lights_fragment_end>",`
          #include <lights_fragment_end>
          reflectedLight.indirectDiffuse *= mix(.16,1.,grassAccess.g);
          reflectedLight.indirectSpecular *= mix(.22,1.,grassAccess.g);
        `),l&&(u.fragmentShader=u.fragmentShader.replace("#include <normal_fragment_begin>",`#include <normal_fragment_begin>
if (!gl_FrontFacing) normal = -normal;`))}}return{apply:a,chart:r}}var _c=[[-7420,13600,590,310,12,410,.46],[-6240,14040,410,175,7,355,.66],[-6870,15020,460,245,9,365,.48],[-6260,14740,320,165,5,320,.72],[-5540,14640,230,120,4,245,.58,66],[-5840,15290,140,100,2,198,.82],[-6790,15910,330,180,7,350,.42],[-6370,16100,210,115,5,320,.76,88],[-5820,15770,150,105,3,250,.66],[-6630,16580,205,100,4,296,.52],[-6060,16360,150,90,3,263,.47,92],[-6470,16990,95,65,2,208,.63],[-6150,17030,72,49,2,189,.78,45],[-5770,16080,62,48,1,173,.71,33],[-10010,16090,560,320,9,410,.47],[-8940,16480,390,240,6,349,.71],[-8150,15630,320,194,5,336,.52],[-9950,17310,380,200,6,360,.54],[-9020,17020,270,140,4,310,.68,85],[-8010,16900,250,150,5,317,.75],[-7230,17480,250,120,4,264,.52],[-9790,18280,270,190,5,358,.45],[-9280,18510,215,124,4,301,.73,75],[-8600,18260,174,120,3,264,.54],[-9630,18900,116,75,2,229,.65],[-8890,18830,95,60,2,201,.72],[-8020,18300,115,65,2,193,.61],[-5500,12480,440,245,8,344,.49],[-5020,11170,310,173,5,302,.7],[-4830,6930,505,254,11,442,.61],[-5370,7140,230,146,5,337,.76],[-5610,9770,625,248,13,432,.46],[-6170,10020,287,141,5,350,.72],[-6970,12740,530,278,11,435,.55],[-7480,12520,222,146,4,342,.62],[-7870,15180,407,207,8,405,.44],[-8460,16950,320,160,6,330,.69],[-9010,17870,243,125,4,312,.52]],Hd=[[-4820,3890,478,206,12,510,.34],[-4330,3690,239,144,5,375,.53],[-4500,2530,406,211,10,459,.39],[-3620,1690,278,138,6,369,.56],[-4870,5940,335,154,8,459,.41]],bc=_c.flatMap(([r,e,t,n,,,,i])=>i?[{x:r,z:e,rx:t,rz:n,height:i}]:[]);function Lo(r){let e=r.clone(),t=r.clone();return e.name="Marram \xB7 living folded leaves",e.roughness=.36,e.userData.coastBake="grass-live",t.name="Marram \xB7 weathered straw",t.roughness=.57,t.anisotropy=.64,t.userData.coastBake="grass-dry",e.onBeforeCompile=t.onBeforeCompile=r.onBeforeCompile,{greenMaterial:e,strawMaterial:t}}function Mc(r,e,t,n=Lo(t)){let i=new Map,s=2*Math.PI,{greenMaterial:o,strawMaterial:a}=n,c=new pe,l=new pe,u=new pe;function h(f,d,m,v,g,y,x,M){let _=f.position.length/3,b=r(d,m)-16,A=Math.cos(v),S=Math.sin(v),w=g*(y?.52+.48*e():.42+.4*e())*(x?.49:1),T=g*(y?.54+.52*e():.68+.48*e()),E=T*(e()-.5)*.65,I=r(d+T*A-E*S,m+T*S+E*A),R=x?I-b+3+e()*22:g*(y?.1+.37*e():.035+.32*e()),C=(y?1.57+1.68*e():1.16+1.6*e())*Math.min(1.2,.58+g/660),U=y?.47+.28*e():.1+.24*e(),P=(e()-.5)*1.8,L=(e()-.46)*1.52,V=e(),F=.76+.46*e();c.setHex(y?4675633:8680521).multiplyScalar(F);let O=M&&!y&&!x;l.setHex(y?V>.57?12762220:10136157:x?12166267:O?V>.5?15849875:15256962:V>.58?15323019:14137718).multiplyScalar(F);let B=7;for(let z=0;z<=B;z++){let N=z/B,H=1-N,q=T*(.37*N+.63*N*N),se=E*N*N,Y=d+A*q-S*se,re=m+S*q+A*se,ne=b+3*N*H*(.88*H+N)*w+N*N*N*R,ge=T*(.37+1.26*N),Le=2*E*N,me=ge*A-Le*S,Ae=ge*S+Le*A,k=3*w*(.88-1.52*N-.36*N*N)+3*N*N*R,W=Math.hypot(me,k,Ae);me/=W,k/=W,Ae/=W;let G=Math.hypot(me,Ae),Q=-Ae/G,$=me/G,ue=-k*$,oe=G,_e=k*Q,ie=Math.cos(P+N*L),fe=Math.sin(P+N*L),ce=Q*ie+ue*fe,Ie=oe*fe,ze=$*ie+_e*fe,ve=C*Math.max(.012,1-N**1.68),le=U*ve;u.copy(c).lerp(l,.08+.89*Z.smoothstep(N,.1,O?.57:.83)),f.position.push(Y-ce*ve,ne-Ie*ve,re-ze*ve,Y+(ue*ie-Q*fe)*le,ne+oe*ie*le,re+(_e*ie-$*fe)*le,Y+ce*ve,ne+Ie*ve,re+ze*ve);for(let ae of[.91,1.05,.96])f.color.push(u.r*ae,u.g*ae,u.b*ae);if(z){let ae=_+3*z;f.indices.push(ae-3,ae,ae-2,ae-2,ae,ae+1,ae-2,ae+1,ae-1,ae-1,ae+1,ae+2)}}}function p([f,d,m,v,g,y,x],M){let _=s*e();for(let b=0;b<g;b++){let A=b*2.39996+_+(e()-.5)*.55,S=b?Math.sqrt(b/g)*(.81+.26*e()):0,w=f+m*S*Math.cos(A),T=d+v*S*Math.sin(A),E=Math.floor(w/4800)+"/"+Math.floor(T/4800),I=[!1,!0].map(P=>{let L=E+(P?"s":"g");return i.has(L)||i.set(L,{position:[],color:[],indices:[],dry:P}),i.get(L)}),R=1.09-.31*S,C=5+Math.floor(e()*5),U=s*e();for(let P=0;P<C;P++){let L=U+s*P/C+(e()-.5)*.5,V=(11+36*e())*R,F=w+V*Math.cos(L),O=T+V*Math.sin(L),B=6+Math.floor(e()*9);for(let z=0;z<B;z++){let N=e()<x+.12*(.5-S),H=!N&&e()<.45,q=L+(e()-.5)*1.85,se=Math.atan2(Math.sin(q)+(M?.28:.12),Math.cos(q)+(M?.69:.27));h(I[N?0:1],F+(e()-.5)*15,O+(e()-.5)*15,se,y*R*(.49+.73*e()),N,H,M)}}}}for(let f of _c)p(f,!1);for(let f of Hd)p(f,!0);return Array.from(i.values(),f=>{let d=new Ne().setIndex(f.indices);d.setAttribute("position",new te(f.position,3)),d.setAttribute("color",new te(f.color,3)),d.computeVertexNormals(),os(d);let m=new de(d,f.dry?a:o);return m.castShadow=m.receiveShadow=!0,m})}var xt=1320,Sc=2027.5,ye={left:492,division:3500,right:6490,head:198,landingEnd:838,workingToe:4170,shortRunJoint:2430,otherToe:2790};function it(r){return 76-.014*(r-ye.head)-.096*Math.max(0,r-ye.landingEnd)}function wc(r,e,t){if(e<0||e>10700||r<-5200||r>8250)return t;let n=Z.smoothstep,{left:i,division:s,right:o,workingToe:a,shortRunJoint:c,otherToe:l}=ye,u=Z.lerp(a,l,n(r,s-250,s+310)),h=Z.lerp(u,c,n(r,s+680,s+1320)),p=Je(e),f=n(e,h+180,10600),d=n(e,100,930)*(1-n(e,6700,9400)),m=Z.lerp(i,p.x-1450,f)-1660*d,v=Z.lerp(o,p.x+1740,f),y=n(r,m-1380,m-160)*(1-n(r,v+80,v+1460))*n(e,0,185)*(1-f),x=n(e,h-1190,h-15),M=n(Math.abs(r-p.x),990,1560),_=x*(-10+M*(12+13*Math.sin(r/330+e/770))),b=i-145+55*Math.sin(e/365),A=(T,E)=>Math.exp(-(((e-T)/E)**2)),S=(136*A(2050,375)+158*A(3040,359))*Math.exp(-(((r-b)/475)**2))*(1-x),w=it(Math.min(e,h))-158*(1-x)+_-S;return Z.lerp(t,w,y)}function sr(r,e,t,n){let i=Z.clamp((r-e)/(t-e),0,1);return{x:n*i*i*(3-2*i),slope:n*6*i*(1-i)/(t-e)}}function Fo(r,e,t,n){let i=Math.max(0,r-e),s=Math.min(i/t,1);return{x:n*(t*(s**3-.5*s**4)+Math.max(0,i-t)),slope:n*s*s*(3-2*s)}}function Je(r,e="working"){let t=Fo(r,1140,7700,-.565),n=Sc+t.x,i=t.slope;if(r>5420){let s=sr(r,5420,9340,-230),o=sr(r,10150,13900,360),a=sr(r,14160,18490,-415);n+=s.x+o.x+a.x,i+=s.slope+o.slope+a.slope}if(e!=="working"){let s=e==="seaward",o=s?Fo(r,5940,4380,-.218):Fo(r,8120,3150,.184),a=s?sr(r,11060,15140,-435):sr(r,10850,13920,235);n+=o.x+a.x,i+=o.slope+a.slope}return{x:n,normalScale:1/Math.hypot(1,i),slope:i}}function Tc(r,e,t,n){let{size:i,step:s,left:o,back:a}=t,c=new Float32Array(r.length),l=new Uint8Array(c.length),u=Z.smoothstep,h=["landward","seaward","working"];for(let p of h){c.set(r);let f=p==="working",d=p==="seaward",m=f?17:d?43:71;for(let v=1;v<i-1;v++){let g=a+(v+.5)*s;if(g<ye.workingToe-160)continue;let y=Je(g,p),x=u(g,ye.workingToe,ye.workingToe+1600),M=u(g,ye.workingToe-160,ye.workingToe+320),_=f?1:u(Math.abs(y.x-Je(g).x),180,830);if(_)for(let b of[-1,1]){let A=y.x+b*xt/(2*y.normalScale),S=b*4.3+m,w=n(g/475+m,S),T=n(g/168,S+7),E=n(g/980,S+3)+.53*n(g/303+9,S-4),I=u(g,7250,9720)*u(E,-.38,.51),R=(g-(b<0?14420:16140))/(b<0?640:510),C=(1-.8*I)*(1-.52*Math.exp(-R*R)),P=(d?b<0?.87:.76:b<0?.74:.62)*(1-.9*u(E,-.08,.68)),L=M*_*(f?C:P)*(.94+.06*w),V=u(g,6500,9400)*u(n(g/810+9,S+6)+.48*w,-.28,.58),F=23+x*(13+7*w+6*V)+(f?0:10),O=F+29+(f?14:37)*x+12*(.5+.5*T)+11*V,B=.2+1.52*u(n(g/230+34,S)+.58*n(g/76,S+2),-.55,.63),z=Math.max(2,Math.floor((A-262-o)/s)),N=Math.min(i-3,Math.ceil((A+262-o)/s)),H=Math.min(8,v,i-1-v),q=Math.round(H*y.slope);for(let se=z;se<=N;se++){let Y=o+(se+.5)*s,re=se+v*i,ne=n(Y/93+m,g/119+3),ge=(Y-A)*y.normalScale+6*T+7*ne,Le=Math.abs(ge),me=L*(1-u(Le,F*.67,O)),Ae=O+10+17*ne,k=ge*b>0,W=(1-u(Math.abs(Le-Ae),3,(k?63:39)+9*w))*L*(.73+.34*ne)*(k?B:.55+.27*B);if(!me&&!W)continue;let G=Math.min(se,i-1-se),Q=H*i+Z.clamp(q,-G,G),$=(2*c[re]+c[re-Q]+c[re+Q]+c[re-2]+c[re+2])/6,ue=6+x*((f?38:34)+11*w+9*T+5*ne+(f?27:9)*V),oe=u(E+.75*ne,-.52,.52),_e=2+x*(13+(k?10:3)*oe+(k?9:3)*V);r[re]=Z.lerp(c[re],$,.68*me)-ue*me+_e*W;let ie=Math.min(e[re],(f?183:201)+7*x+9*ne-(f?20:8)*V),fe=Z.lerp(e[re],ie,.82*me);e[re]=Math.round(Z.lerp(fe,251,Math.min(1,.63*W))),l[re]=Math.max(l[re],Math.round(255*me))}}}}return l}function No(r,e,t,n){let i=[[2,83],[56,84],[87,81],[151,78],[194,76],[194,17],[2,17]],s=[],o=[],a=[],c=[],l=[],u=i.length,h=e-r,p=Math.ceil(h/18);for(let d=0;d<=p;d++){let m=r+h*d/p;for(let v=0;v<u;v++){let[g,y]=i[v],x=Math.abs(Math.abs(m-Sc)-xt/2),_=(t&&v<5?Math.exp(-((x/(65+.12*g))**2)):0)*(.83+.17*Math.sin(Math.PI*g/194));if(s.push(m,y-8.5*_,g),o.push(g/410,m/620),a.push(.67+.49*_,.63+.44*_,.56+.4*_),c.push(_),d<p){let b=d*u+v,A=d*u+(v+1)%u;l.push(b,A,b+u,A,A+u,b+u)}}}for(let d=1;d<u-1;d++)l.push(0,d+1,d,p*u,p*u+d,p*u+d+1);let f=new Ne().setIndex(l);return f.setAttribute("position",new te(s,3)),f.setAttribute("uv",new te(o,2)),f.setAttribute("color",new te(a,3)),f.setAttribute("wheelPolish",new te(c,1)),f.computeVertexNormals(),new de(f,n)}var{workingToe:or,shortRunJoint:Bo,otherToe:Ac}=ye,Wd=[[750,or,345,475,530,91,-.24],[1580,or,287,279,505,36,.3],[1975,or,133,185,335,28,-.17],[3125,or,359,385,580,69,.23],[4930,Bo,322,315,420,54,.19],[5560,Bo,185,185,310,36,-.39],[6240,Bo,410,450,620,82,.33],[3595,Ac+12,450,440,680,54,-.28],[4130,Ac+89,330,211,381,36,.26]],qn=Z.smoothstep;function Ec(r,e,t){let n=new Int16Array(r.length);function i(o,a,c,l,u){let h=Math.max(0,Math.floor((o-c-t.left)/t.step)),p=Math.min(t.size,Math.ceil((o+c-t.left)/t.step)),f=Math.max(0,Math.floor((a-l-t.back)/t.step)),d=Math.min(t.size,Math.ceil((a+l-t.back)/t.step));for(let m=f;m<d;m++)for(let v=h;v<p;v++)u(t.left+(v+.5)*t.step-o,t.back+(m+.5)*t.step-a,v+m*t.size)}function s(o,a){r[o]+=a,n[o]+=Math.round(a);let c=qn(a,0,40);e[o]=Math.round(Z.lerp(e[o],248,.89*c))}for(let[o,a,c,l,u,h,p]of Wd)i(o,a,c+80,Math.max(l,u)+165,(f,d,m)=>{let v=(f-.15*d-13*Math.sin(d/57+f/106)-8*Math.cos(d/29+o))/c,g=(h<46?32:-24)+p*f+30*Math.sin(f/61+o)+12*Math.sin(f/27+.6),y=d-g,x=1-qn(Math.abs(v),.13,1),M=1-qn(Math.abs(y)/(y<0?l:u),.025,1);if(!x||!M)return;let _=Je(a+d),b=Math.abs(Math.abs((o+f-_.x)*_.normalScale)-xt/2),A=a===or?qn(b,74,211):1,S=1+.12*Math.sin(f/57+d/77)+.065*Math.sin(f/28-d/43);s(m,h*x*M*A*S)});for(let{x:o,z:a,rx:c,rz:l,height:u}of bc){let h=145+.69*c,p=365+1.65*c,f=102+.82*l;i(o,a,p+f,p*.52+f,(d,m,v)=>{let g=.923*d+.385*m,y=-.385*d+.923*m,x=g-.23*c,M=x<0?h:p,_=x/M,b=Math.max(0,_),A=f*(1-.53*Math.min(1,b)),S=31*Math.sin(g/143+o*.003)+.08*g,w=(y-S)/A,T=Math.hypot(_,w),E=1-qn(T,.07,1),I=Math.hypot((g+.72*h)/(.63*h),y/(1.16*f)),R=1-qn(I,.14,1),C=1+.065*Math.sin(g/34+y/67)*qn(T,.22,.75),U=Math.round(u*(E*C-.17*R));U&&s(v,U)})}return n}var $e=Z.smoothstep;function Cc(r){return()=>(r=Math.imul(r,1664525)+1013904223>>>0,r/4294967296)}function Rc(r,e,t,n,i){let{left:s,back:o,size:a,step:c}=r,l=Math.max(0,Math.floor((e-n-s)/c)),u=Math.min(a,Math.ceil((e+n-s)/c)),h=Math.max(0,Math.floor((t-n-o)/c)),p=Math.min(a,Math.ceil((t+n-o)/c));for(let f=h;f<p;f++)for(let d=l;d<u;d++)i(s+(d+.5)*c-e,o+(f+.5)*c-t,d+f*a)}function Ic(r,e,t,n){let i=Cc(77139);for(let s=0;s<264;s++){let o=ye.workingToe+450+i()*17100,a=Je(o),c=-3160+i()*6240,l=a.x+c,u=c<-1180?.64:.2;if(i()<u+.19*n(l/860+12,o/920))continue;let h=Math.atan(a.slope)+2.3*(i()-.5),p=170+390*i(),f=2+Math.floor(8*i()),d=.43+.57*i(),m=$e(o,6800,10700)*(1-$e(o,18900,21400))*$e(n(l/610+16,o/790-8)+.43*n(l/1210,o/1310),-.29,.62);for(let v=0;v<f;v++){let g=l+(i()-i())*p,y=o+(i()-i())*p*1.22,x=73+i()**1.5*157,M=48+i()*82,_=h+(i()-.5)*1.8,b=Math.sin(_),A=Math.cos(_),S=d*(16+i()**1.1*43)*(1+.8*m),w=(i()-.5)*.88,T=i()<.7?1:-1;Rc(t,g,y,1.65*Math.max(x,M),(E,I,R)=>{let C=(E*b+I*A)/x,U=(E*A-I*b)/M+w*C*C,P=n((g+E)/69+4,(y+I)/73)*.18,L=Math.hypot(U*(1+.12*C),C)+P;if(L>1.5)return;let V=$e(T*U+.35*C,-.26,.94),F=1-$e(L,.15+.22*V,1.12-.14*V),O=(1-$e(Math.abs(L-1.02),.055,.42))*V,B=.47+.53*$e(e[R],166,239);r[R]+=S*B*(.57*O-F),e[R]=Math.round(Z.lerp(e[R],183,.34*F)+.24*O*(252-e[R]))})}}}var Xd=[{pass:"seaward",from:4290,to:21230,near:-910,far:285,bend:11700,sway:410,gait:552,strength:.88,out:!1},{pass:"working",from:4820,to:20980,near:1140,far:620,bend:14300,sway:340,gait:618,strength:.78,out:!0},{pass:"landward",from:6070,to:20820,near:470,far:-360,bend:15300,sway:275,gait:530,strength:.78,out:!1},{pass:"seaward",from:8210,to:20530,near:-620,far:-850,bend:15600,sway:380,gait:680,strength:.62,out:!0},{pass:"working",from:7300,to:19210,near:2140,far:1050,bend:12400,sway:450,gait:559,strength:.68,out:!1},{pass:"working",from:8420,to:18110,near:-2010,far:235,bend:13600,sway:325,gait:573,strength:.91,out:!0},{pass:"seaward",from:9910,to:19550,near:-990,far:1250,bend:15700,sway:230,gait:534,strength:.84,out:!1}],qd=[{pass:"working",from:4240,to:21480,near:840,far:-205,bend:12740,sway:335,gait:478,strength:1.12,out:!1},{pass:"seaward",from:4760,to:20410,near:-1090,far:195,bend:12400,sway:290,gait:624,strength:.92,out:!0},{pass:"working",from:11980,to:17520,near:1780,far:-1610,bend:14800,sway:260,gait:466,strength:.97,out:!1},{pass:"working",from:6830,to:18560,near:-710,far:320,bend:13100,sway:390,gait:587,strength:1.03,out:!0},{pass:"working",from:7780,to:19120,near:-1020,far:-2310,bend:13450,sway:270,gait:529,strength:1.19,out:!1,followers:1},{pass:"seaward",from:9600,to:18350,near:-1060,far:1110,bend:13700,sway:320,gait:515,strength:1.17,out:!0,followers:1},{pass:"working",from:12250,to:16630,near:-2630,far:180,bend:14350,sway:165,gait:475,strength:1.23,out:!0},{pass:"working",from:15230,to:19240,near:380,far:-1510,bend:16910,sway:205,gait:545,strength:1.13,out:!1}];function as(r,e,t,n){let i=Z.clamp((t-e.left)/e.step-.5,0,e.size-1),s=Z.clamp((n-e.back)/e.step-.5,0,e.size-1),o=Math.floor(i),a=Math.floor(s),c=Math.min(o+1,e.size-1),l=a*e.size,u=Math.min(a+1,e.size-1)*e.size;return Z.lerp(Z.lerp(r[l+o],r[l+c],i-o),Z.lerp(r[u+o],r[u+c],i-o),s-a)}function Yd(r,e,t,n,i,s,o){let{x:a,z:c,heading:l,side:u,half:h,width:p,depth:f,heelLoad:d,toeLoad:m,drag:v}=i,g=h*(1.84+v);if(a+g<t.left||c+g<t.back||a-g>t.left+t.size*t.step||c-g>t.back+t.size*t.step)return;let y=Math.cos(l),x=Math.sin(l),M=p*1.72,_=h*1.48,b=as(r,t,a-y*M,c+x*M),A=as(r,t,a+y*M,c-x*M),S=as(r,t,a-x*_,c-y*_),w=as(r,t,a+x*_,c+y*_),T=(b+A+S+w)*.25,E=(A-b)/(2*M),I=(w-S)/(2*_),R=[],C=[],U=0,P=0;Rc(t,a,c,g,(F,O,B)=>{let z=y*F-x*O,N=x*F+y*O,H=u*z/p,q=N/h;if(Math.abs(H)>2.12||q<-1.55||q>1.82+v)return;let se=n((a+F)/54+21,(c+O)/62-11),Y=Math.abs(H-.06)/.79,re=Math.abs(q+.61)/.4,ne=.6*Math.hypot(Y,re)+.4*Math.max(Y,re)+.09*se,ge=Math.hypot((H+.1+.11*q)/.98,(q-.42)/.62)+.12*se,Le=Math.hypot((H-.38)/.49,(q+.08)/.59),me=Math.max(d*(1-$e(ne,s?.13:.49,1.04)),m*(1-$e(ge,s?.18:.44,1.06)),Math.min(d,m)*.64*(1-$e(Le,.3,1))),Ae=$e(e[B],160,243);if(me>0){let ie=T+z*E+N*I,fe=me*Math.max(0,r[B]-ie+f*(.55+.45*Ae));r[B]-=fe,U+=fe,fe>0&&(e[B]=Math.round(Z.lerp(e[B],s?184:155,me*(s?.45:.73))),o&&(o[B]=Math.max(o[B],Math.round((s?167:245)*me))))}let k=Math.min(ne,ge,Le),W=$e(.73*H+.53*q+.49*se,-.32,.91),G=$e(se+.25*H,-.52,.56),Q=(1-$e(Math.abs(k-1.09),.06,.45))*(.27+.73*G)*W,$=$e(k,.89,1.14)*(1-$e(k,1.22,1.87))*(.15+.48*W),ue=.06+.55*(q-.68)+.24*se,oe=v*(1-$e(Math.hypot((H-ue)/1.18,(q-1.19)/(.48+v)),.17,1))*m,_e=(Q+$+oe)*(.83+.17*se);_e>0&&(R.push(B),C.push(_e),P+=_e)});let L=P?U*(s?.41:.63)/P:0,V=f*(s?.32:.4+.12*v);for(let F=0;F<R.length;F++){let O=R[F],B=V*Math.tanh(L*C[F]/V);r[O]+=B;let z=$e(B,0,24);e[O]=Math.round(Z.lerp(e[O],251,.52*z)),o&&(o[O]=Math.round(o[O]*(1-.73*z)))}}function Oo(r,e,t,n,i,s){let o=i==="earlier",a=Cc(o?94021:15069);for(let c of o?Xd:qd){let l=a()*Math.PI*2,u=h=>c.near+(c.far-c.near)*$e(h,c.bend-1950,c.bend+1950)+c.sway*(Math.sin(h/1730+l)+.32*Math.sin(h/695+l*2));for(let h=0;h<1+(c.followers??0);h++){let p=123+25*a(),f=50+15*a(),d=l+a()*2,m=c.gait*(.91+.15*a()),v=a()*m,g=M=>h*(120+255*Math.sin(M/1070+d)),y=M=>u(M)+g(M),x=c.out?c.from+v:c.to-v;for(let M=0;x>=c.from&&x<=c.to;M++){let _=M%2===0?1:-1,b=Je(x,c.pass),A=b.slope+(y(x+60)-y(x-60))/120,S=Math.atan(A)+(c.out?0:Math.PI),w=(72+a()*38)*_,T=b.x+y(x)+Math.cos(S)*w,E=x-Math.sin(S)*w;if(x+=(c.out?1:-1)*m*(.76+.46*a())/Math.hypot(1,A),a()<(o?.2:.045))continue;let I=$e(n(T/580+47,E/695-14),-.61,.59),R=(36+(o?22:48)*I+23*a())*c.strength*(o?.67:1),C=a(),U=C<.18?.22+C:.76+.22*a(),P=C>.84?.35+.16*a():.81+.19*a();Yd(r,e,t,n,{x:T,z:E,side:_,half:p,width:f,heading:S+_*(.05+.17*a())+(a()-.5)*.37,depth:R,heelLoad:U,toeLoad:P,drag:.14+.72*a()**1.5},o,s)}}}}function Pc(r,e,t){let{size:n,step:i,left:s,back:o}=t,a=new Float32Array(r.length),c=[];for(let f=1;f<n-1;f++){let d=o+(f+.5)*i;if(d<ye.workingToe+300||d>22e3)continue;let m=Math.max(1,Math.floor((Je(d,"seaward").x-1620-s)/i)),v=Math.min(n-2,Math.ceil((Je(d,"landward").x+1610-s)/i));m<=v&&c.push({first:f*n+m,last:f*n+v})}function l(f,d,m,v){let g=r[f]-r[d],y=Math.abs(g);if(y<=.58*m)return;let x=Z.clamp((250-.5*(e[f]+e[d]))/85,0,1),M=y-m*(.58+.18*x);if(M<=0)return;let _=Math.sign(g)*M*v;a[f]-=_,a[d]+=_}if(!c.length)return;let u=c[0].first-1,h=c[c.length-1].last+n+1,p=i*Math.SQRT2;for(let f=0;f<6;f++){for(let{first:d,last:m}of c)for(let v=d;v<=m;v++)l(v,v+1,i,.145),l(v,v+n,i,.145),l(v,v+n-1,p,.075),l(v,v+n+1,p,.075);for(let d=u;d<=h;d++)r[d]+=a[d],a[d]=0}}var Vt=16600,Dc=8e4;function Uc(r,e,t,n,i,s,o){let a=[r];for(let c=0;c<t;c++){let l=r+e*c/t,u=r+e*(c+1)/t,h=e!==Vt?1:u>s&&l<o?18:u>n&&l<i?9:1;for(let p=1;p<=h;p++)a.push(l+(u-l)*p/h)}return a}function zo(r,e){let t=[r[0]];for(let n=1;n<r.length;n++){let i=r[n-1],s=r[n];e((i+s)/2)&&t.push((2*i+s)/3,(i+2*s)/3),t.push(s)}return t}function Yn(r,e,t,n,i){let s=Uc(r,t,i,-10200,e===0?7150:3300,-10300,1250),o=Uc(e,n,i,200,20800,8600,19800),a=v=>v>ye.workingToe-510&&v<ye.workingToe+240,c=v=>v>ye.shortRunJoint-510&&v<ye.otherToe+300,l=t===Vt&&n===Vt&&e===0,u=l?zo(o,v=>a(v)||c(v)):o,h=l&&r===0?zo(s,v=>v>330&&v<3600):s,p=l&&r===0?zo(s,v=>v>3200&&v<6660):s,f=u.map(v=>a(v)?h:c(v)?p:s),d=f.reduce((v,g)=>v+g.length,0),m=2*d-f[0].length-f[f.length-1].length-2*(f.length-1);return{zs:u,rows:f,count:d,triangles:m,casts:r<14500&&r+t>-1e4&&e<31e3&&e+n>4e3}}function ko(){let r=[];for(let s=-2;s<2;s++)for(let o=-2;o<2;o++)r.push(Yn(o*Vt,s*Vt,Vt,Vt,39));let e=2*Vt,t=205e3,n=6*Vt,i=-4*Vt;return r.push(Yn(-t,-e,t-e,t+e,40),Yn(0,i,e,-e-i,78),Yn(e,i,n-e,e-i,180),Yn(e,e,n-e,t-e,40),Yn(n,-e,t-n,t+e,40),Yn(-e,e,2*e,t-e,30)),r}var Vo=new Float32Array(1),Zd=new Int32Array(Vo.buffer);function Lc(r,e){return Vo[0]=r,Zd[0]+=e>>>1^-(e&1),Vo[0]}var Zn=class{a=0;b=0;c=0;d=0;predict(){return 4*(this.a+this.c)-6*this.b-this.d}push(e){this.d=this.c,this.c=this.b,this.b=this.a,this.a=e}},ar=class extends Zn{rows=[];column=0;hasHistory=!1;vertical=0;beginRow(e,t){this.rows[0]?.length!==e?this.rows=Array.from({length:5},()=>new Float64Array(e)):this.rows.unshift(this.rows.pop()),this.column=0,this.hasHistory=t,this.a=this.b=this.c=this.d=0}predict(){if(!this.hasHistory)return super.predict();let e=this.column,t=this.rows;return this.vertical=4*(t[1][e]+t[3][e])-6*t[2][e]-t[4][e],this.vertical+(2*this.a-this.b)}push(e){this.rows[0][this.column++]=e,super.push(this.hasHistory?e-this.vertical:e)}},cs=class{height=new ar;normalX=new ar;normalZ=new ar;previousRow;previousZ=0;step=0;rowsSeen=0;beginRow(e,t){let n=t-this.previousZ;(!(this.previousRow===e||this.previousRow?.length===e.length&&e.every((o,a)=>o===this.previousRow[a]))||this.rowsSeen>=2&&Math.abs(n-this.step)>1e-6)&&(this.rowsSeen=0);let s=this.rowsSeen>=4;this.height.beginRow(e.length,s),this.normalX.beginRow(e.length,s),this.normalZ.beginRow(e.length,s),this.rowsSeen++,this.previousRow=e,this.previousZ=t,this.step=n}};function Fc(r,e){let t=2166136261;for(let n of[r,e]){let i=new Uint32Array(n.buffer,n.byteOffset,n.length);for(let s=0;s<i.length;s++)t=Math.imul(t^i[s],16777619)}return t>>>0}function Nc(r){let e=new DataView(r.buffer,r.byteOffset,r.byteLength);if(r.length<8)throw new Error("Incomplete sand survey");let t=e.getUint32(0,!0),n=t===860114515;if(!n&&t!==843337299)throw new Error("Unknown sand survey");let i=e.getUint32(4,!0),s=new Map,o=8;for(let a=0;a<i;a++){let c=n?28:24;if(o+c>r.length)throw new Error("Incomplete sand tile header");let l=e.getUint32(o,!0),u=e.getUint32(o+4,!0),h=[];if(l>=22||u===0||s.has(l))throw new Error("Invalid sand tile");let p=n?e.getUint32(o+24,!0):void 0,f=[0,1,2,3].map(d=>e.getUint32(o+8+4*d,!0));o+=c;for(let d of f){if(d<u||o+d>r.length)throw new Error("Incomplete sand tile");let m=r.subarray(o,o+d),v=0,g=0;for(let y of m){if(g++,g===5&&y>15)throw new Error("Invalid terrain residual");y<128&&(v++,g=0)}if(v!==u||g)throw new Error("Wrong number of terrain samples");h.push(m),o+=d}s.set(l,{count:u,channels:h,shapeHash:p})}if(o!==r.length)throw new Error("Unexpected sand survey length");return s}function Bc(r){let e=[0,0,0,0];function t(n){let i=r[n],s=e[n],o=i[s++],a=o&127,c=7;for(;o>=128;)o=i[s++],a|=(o&127)<<c,c+=7;return e[n]=s,a>>>0}return{value:(n,i)=>Lc(i,t(n)),normalY(n,i){let s=t(3);return{y:Lc(Math.sqrt(Math.max(0,1-n*n-i*i)),s>>>1),sourceHeight:!!(s&1)}}}}var ht=2*Math.PI,ee=Z.smoothstep;function Gt(r){return()=>(r=Math.imul(r,1664525)+1013904223>>>0,r/4294967296)}function zc(r){let e=ee(r,14e3,53200)*(1-ee(r,77500,98200));return-22500+1900*Math.sin(r/12500)+.085*r-e*(44700+3e3*Math.sin(r/9400))}function Sn(r){return 2450-.425*r+460*Math.sin(r/4200)}function kc(r,e){return(1-ee(r+.035*e,-7e3,-4e3))*(1-ee(e,9300,15300))}function jd(r,e){if(e<4e3||e>31e3||r<-1e4||r>14500)return 0;let t=1/Math.sqrt(1+.615**2),n=.615*t,i=r-840,s=e-16e3,o=-n*i+t*s,a=t*i+n*s;if(o<=-1e4||o>=13200||a<-5500||a>9600)return 0;let c=380*Math.sin(o/1430+.35)+160*Math.sin(o/750-.5)+65*Math.sin(o/420),l=a-c,u=ee(o,-1e4,-2400)*(1-ee(o,6300,13200)),h=(v,g)=>Math.exp(-(((o-v)/g)**2)),p=840*h(-3400,1600)+740*h(-520,1060)+1050*h(2e3,1350)+660*h(4730,930)+1020*h(6780,1380),f=610*h(-3830,1e3)+415*h(-1760,760)+125*h(3660,335),m=u*(750+p-f+50*Math.sin(o/340+.83)+50*Math.cos(o/570))-(l<0?.56:.253)*(Math.sqrt(l*l+44100)-210);return m>170?m-85:Math.max(0,m)**2/340}function Qd(r,e){if(e<3700||e>18100||r>-2700||r<-10200)return 0;let t=-4380-.342*(e-5100)+150*Math.sin(e/790)+70*Math.sin(e/430+.6),n=r-t;if(Math.abs(n)>2600)return 0;let i=(a,c)=>Math.exp(-(((e-a)/c)**2)),s=255*i(6100,870)+335*i(8220,1110)+280*i(11070,1070)+305*i(13650,1340)+205*i(16170,880),o=n<0?610+75*Math.sin(e/680):1090;return s*Math.exp(-((n/o)**2))*ee(e,3700,5150)*(1-ee(e,16800,18100))*(1-ee(Math.abs(n),1950,2600))}function ls(r,e){return e?-38100-.28*(r-32500)+1750*Math.sin((r-31600)/8550):-17300-.39*(r-19e3)+1290*Math.sin((r-16700)/5870)+410*Math.sin(r/2310)}var Vc=[[22100,0,19,1800],[25800,0,41,2050],[28e3,0,21,1040],[37e3,0,26,1830],[41500,0,39,2500],[46700,0,23,1310],[52300,0,18,1160],[42600,1,29,2100],[54400,1,21,1660],[64600,1,32,2360]];function ep(r,e){if(e>-11e3||r<19600||r>69e3)return 0;let t=0;for(let[n,i,,s]of Vc){let o=(r-n)/s;if(Math.abs(o)>1.4)continue;let a=(e-ls(r,!!i)-440-190*Math.sin(r/565))/1040;Math.abs(a)>1.6||(t=Math.max(t,1-ee(o*o+a*a,.12,1.75)))}return t*(.68+.19*Math.sin(r/810+e/611)+.12*Math.cos(r/429-e/725))}function tp(r,e){if(r<=12400||r>=92500||e>=-3900||e<=-65400)return 0;let t=(c,l)=>Math.exp(-(((r-c)/l)**2)),n=ls(r,!1)-e,i=ls(r,!0)-e,s=ee(r,12400,23700)*(1-ee(r,60300,78600))*(1250+785*t(26300,3710)+470*t(41900,5900)-706*t(33500,2970)),o=ee(r,27600,39400)*(1-ee(r,71400,92500))*(1770+695*t(43800,5540)+740*t(66100,7150)-485*t(53e3,4620)),a=(c,l,u)=>Math.exp(-((c/(c<0?l:u))**2));return s*a(n,4430,7740)+o*a(i,5600,9160)}function cr(r,e){let t=Math.hypot(Math.max(0,-r,r-7200),Math.max(0,e,-9800-e)),n=ee(t,170,2400),i=(m,v,g,y)=>Math.exp(-(((r-m)/g)**2+((e-v)/y)**2)),s=740*i(-6750,-1800,3900,10300)+940*i(13600,-5e3,4200,11e3)+410*i(-14300,-1e4,5200,6300),o=340*i(-4200,3900,2200,1470)+360*i(-7090,6300,2050,1650)+210*i(-2670,1350,1710,970)+230*i(-9530,8410,2740,1360),a=85*Math.sin(r/2800+e/1600)+55*Math.cos(r/860-e/3200)+27*Math.sin(r/570+e/890),c=ee(Math.abs(r-Sn(e)),950,2550),l=74*Math.sin(r/640+e/970+.8*Math.cos(e/670))+35*Math.sin(e/410-r/1350),u=117*i(-365,-870,620,1320)+43*i(200,190,540,740)+64*i(6600,180,790,840),h=120*i(-5390,12600,1030,1550)+95*i(-6450,15100,1040,1250)+64*i(-7260,17850,900,1300),p=n*(s*(.43+.57*c)+(a+l)*(.34+.66*c)+o+h)+u+jd(r,e)+Qd(r,e)+tp(r,e),f=Z.lerp(p,-405+.11*p,kc(r,e)),d=ee(e-zc(r),-4500,4200);return wc(r,e,Z.lerp(-1260,f,d))}var wn=27200,yt=-14500,_t=-3600;var np,ur;function Wo(){return np??=qc(qo())}function Gc(r,e){return r<=yt||r>=yt+wn||e<=_t||e>=_t+wn?0:(ur??Wo()).elevation(r,e)}function Hc(r){return r.zs.at(-1)<=_t||r.zs[0]>=_t+wn||r.rows[0].at(-1)<=yt||r.rows[0][0]>=yt+wn}function sn(r,e){return cr(r,e)+Gc(r,e)}function Xo(r,e){return(ur??Wo()).buriedDepth(r,e)}function xi(r,e){return sn(r,e)-Xo(r,e)}function Wc(r,e,t,n){let i=Math.exp(-(((r-Sn(e))/1700)**2)),s=(1-.5*i)*(.81+.16*Math.sin(r/2300+e/1600)),o=ee(t,-650,-80),c=(.95+.025*Math.sin(r/440+e/1570)+.02*Math.cos(e/660-r/1220))*(1-.075*i),l=(1-ee(r-Sn(e),-1020,-220))*ee(e,0,6800),u=ep(r,e);return n.setRGB(c*(1-.14*l)*(.64+.36*o)*s**.12*(1-.36*u),c*(1-.11*l)*(.7+.3*o)*s**.11*(1-.23*u),c*(1-.08*l)*(.74+.26*o)*s**.09*(1-.29*u))}var lr={left:352,back:1840,spanX:6360,spanZ:3010};var ip=512,rp=224;function sp(r=Wo()){let e=ip,t=rp,n=new Uint16Array(e*t*4),i=new pe,s=Gi.toHalfFloat;for(let o=0;o<t;o++)for(let a=0;a<e;a++){let c=lr.left+(a+.5)*lr.spanX/e,l=lr.back+(o+.5)*lr.spanZ/t,u=4*(a+o*e),h=sn(c,l);n[u]=s(h-it(l)),n[u+1]=s(r.buriedDepth(c,l)),n[u+2]=s(r.packingAt(c,l)/255),Wc(c,l,h,i),n[u+3]=s(.2126*i.r+.7152*i.g+.0722*i.b)}return n}function qo(r){let t=wn/1280,n=Gt(2083),i=Float32Array.from({length:256*256},()=>2*n()-1);function s(_,b){let A=Math.floor(_),S=Math.floor(b),w=_-A,T=b-S,E=w*w*(3-2*w),I=T*T*(3-2*T),R=A&255,C=S&255,U=A+1&255,P=S+1&255;return(1-I)*((1-E)*i[C*256+R]+E*i[C*256+U])+I*((1-E)*i[P*256+R]+E*i[P*256+U])}let o=1280*1280,a=new Float32Array(o),c=new Uint8Array(4*o),l=new Uint8Array(o);for(let _=0;_<1280;_++){let b=_t+(_+.5)*t,A=Sn(b);for(let S=0;S<1280;S++){let w=yt+(S+.5)*t,T=S+_*1280,E=1-ee(Math.abs(w-A),580,3200),I=s(w/1150+9,b/1260+19),R=s(w/360,b/220),C=s(w/102+4,b/103),U=s(w/176+.52*R,b/226+.53*I),P=.28+.72*ee(R+.55*I,-.72,.58),L=.78*w+.63*b+115*Math.sin(b/880+w/1190)+260*I+85*R,V=ht*L/248,F=ee(s(w/560-7,b/410+12)+.32*I,-.14,.65),O=F*(1-.65*E),B=ht*(.94*w+.31*b+128*R+160*I)/207,z=(Math.cos(V)+.26*Math.sin(2*V))*(1+9*O)+2*(1-F)*Math.cos(B),N=(1-ee(Math.abs(w-A+820),1700,3900))*ee(b,3400,9300)*(1-ee(b,19900,22700)),H=0;if(N>0){let se=-.64*w+.77*b,Y=.77*w+.64*b,re=s(se/316+3,Y/540-8),ne=s(se/150,Y/320),ge=(Y+77*re+30*ne+108*I)/133,Le=ge-Math.floor(ge),me=.29+.05*R,Ae=Le<me?ee(Le,0,me):1-ee(Le,me,1),k=ee(s(se/121-12,Y/218+4)+.35*R,-.36,.53);H=N*(1+19*k*k)*(Ae-.43)*(.7+.3*P)}a[T]=(15-5*N)*R+(6-2*N)*C+26*I+z+H-(15-6*N)*ee(U+.25*C,.18,.64)*P;let q=N*(.46+.54*ee(U+.48*R+.29*I,-.58,.72));l[T]=Z.clamp(245+6*I+4*C+7*R-13*E*P-61*q,144,255)}}function u(_,b,A,S,w,T,E){let I=Math.cos(A),R=Math.sin(A),C=S+w+Math.abs(E);for(let U=Math.max(0,Math.floor((b-C-_t)/t));U<Math.min(1280,(b+C-_t)/t);U++)for(let P=Math.max(0,Math.floor((_-C-yt)/t));P<Math.min(1280,(_+C-yt)/t);P++){let L=yt+(P+.5)*t-_,V=_t+(U+.5)*t-b,F=(-R*L+I*V)/S;if(Math.abs(F)>=1)continue;let O=I*L+R*V-E*F*F,B=O<0?1-ee(-O,0,w*.36):1-ee(O,0,w),z=1-ee(Math.abs(O+w*.63),w*.11,w*.71),N=1-ee(Math.abs(F),.18,1),H=P+U*1280;a[H]+=T*N*(B-.38*z);let q=B*N*Math.min(1,T/19);l[H]=Math.round((l[H]+(249-l[H])*.73*q)*(1-.055*z*N))}}for(let _=-2400;_<22300;_+=275)for(let b=-12100;b<9500;b+=315){let A=b+(n()-.5)*430,S=_+(n()-.5)*380,w=s(A/820+12,S/690-4)+.5*s(A/360,S/580+8);if(n()>.14+.76*ee(w,-.65,.6)||S<1500&&A>-300&&A<7400)continue;let T=ee(Math.abs(A-Sn(S)),290,1850),E=.52+.64*s(A/670,S/1220)+.75*(n()-.5),I=1-(.54-.31*T)*ee(S,3800,11600)*(1-ee(Math.abs(A-Sn(S)+650),2250,5100));u(A,S,E,(84+n()*154)*I,(60+n()*101)*I,(15+n()*28)*(.75+.25*T)*I,(n()-.45)*85*I)}for(let[_,b,A,S,w,T,E]of[[220,10060,.59,460,280,54,102],[-290,10690,.38,650,330,77,-120],[-510,11150,.48,438,285,67,70],[-1150,11640,.78,570,360,81,135],[-1230,11940,.51,350,220,46,-50],[-1510,12620,.35,615,295,68,142],[-1890,13220,.65,412,257,55,-81],[-4307,17415,.47,360,205,44,76],[-4510,17710,.68,282,186,38,-63]])u(_,b,A,S,w,T,E);let h=Gt(109735);for(let _=6100;_<21400;_+=87)for(let b=-3900;b<2100;b+=94){let A=_+(h()-.5)*150,S=Sn(A)+b+(h()-.5)*159,w=.4+.54*ee(s(S/390+34,A/455-2)+.53*s(S/740,A/980),-.61,.62),T=(1-ee(Math.abs(b+900),1950,3350))*ee(A,6100,9400)*(1-ee(A,19400,21400));if(h()>T*w)continue;let E=.93+1.36*s(S/435-5,A/510)+1.55*(h()-.5);u(S,A,E,28+h()*44,29+h()*40,6+h()*13,(h()-.42)*42)}let p=new Uint8Array(o);for(let _=0;_<1280;_++){let b=_t+(_+.5)*t;if(b<4400||b>21700)continue;let A=Je(b),S=ee(b,4400,8300)*(1-ee(b,19900,21700)),w=-1840+250*Math.sin(b/1750)+180*Math.sin(b/870+1);for(let T=0;T<1280;T++){let E=yt+(T+.5)*t,I=T+_*1280,R=(E-A.x)*A.normalScale;if(R<-3950||R>1480)continue;let C=s(E/1190+26,b/1520-6),U=s(E/335,b/480+6),P=(1-ee(Math.abs(R-w-260*C),590,1570))*S,L=(1-ee(Math.abs(R),710,1450))*S,V=ee(s(E/495-9,b/710+16)+.27*U,-.51,.48),O=(.41*E+.91*b+72*Math.sin(b/680+E/820)+112*C+33*U)/192+.18*Math.sin(E/390-b/530),B=O-Math.floor(O),z=.33-.061*V+.037*U,N=B<z?ee(B,0,z):1-ee(B,z,1),H=(19+22*ee(C+.53*U,-.61,.39))*(.16+.84*V),q=Math.max(P*(.6+.32*V),L*(.25+.22*ee(U,-.51,.57))),se=17*C+5*U+(N-.46)*H*P;a[I]=Z.lerp(a[I],se,q);let Y=P>L?230+23*N:213;l[I]=Math.round(Z.lerp(l[I],Y,.79*q)),p[I]=Math.round(255*q)}}for(let _=0;_<1280;_++){let b=_t+(_+.5)*t;if(b<0||b>7900)continue;let A=Je(b),S=ee(b,ye.shortRunJoint,7500),w=Z.lerp(ye.left,A.x-1050,S),T=Z.lerp(ye.right,A.x+1050,S);for(let E=0;E<1280;E++){let I=yt+(E+.5)*t,R=E+_*1280,C=ee(I,w-660,w)*(1-ee(I,T,T+560))*ee(b,0,180)*(1-ee(b,ye.workingToe+250,7900));a[R]*=1-.9*C,l[R]=Math.round(Z.lerp(l[R],211,.68*C))}}let f={size:1280,step:t,left:yt,back:_t};Ic(a,l,f,s),Oo(a,l,f,s,"earlier",p);let d=Tc(a,l,f,s);for(let _=0;_<o;_++)d[_]=Math.max(d[_],p[_]);Oo(a,l,f,s,"recent",d),Pc(a,l,f);let m=Ec(a,l,f);r?.({heights:a,burial:m,size:1280});let v=Math.hypot(wt.x,wt.z),g=[1.2,2.4,3.8,5.6,7.9,11.5,16.7,24.3].map(_=>{let b=Math.round(wt.x/v*_),A=Math.round(wt.z/v*_);return{x:b,z:A,index:A*1280+b,rise:Math.hypot(b,A)*t*wt.y/v}}),y=[1,-1,1280,-1280,1281,-1281,1279,-1279],x=t*Math.SQRT2;for(let _=0;_<1280;_++)for(let b=0;b<1280;b++){let A=b+_*1280,S=(a[_*1280+Math.min(1279,b+1)]-a[_*1280+Math.max(0,b-1)])/(2*t),w=(a[Math.min(1279,_+1)*1280+b]-a[Math.max(0,_-1)*1280+b])/(2*t),T=ee(Math.min(b,_,1280-b-1,1280-_-1),0,12);c[4*A]=Z.clamp(Math.round(128-82*S*T),0,255),c[4*A+1]=Z.clamp(Math.round(128-82*w*T),0,255);let E=0;if(b>24&&_>24&&b<1255&&_<1255)for(let R of g)E=Math.max(E,a[A+R.index]-a[A]-R.rise);c[4*A+2]=255*(1-.98*ee(E,0,8)*T);let I=1;if(b>5&&_>5&&b<1274&&_<1274){let R=a[A];for(let C=0;C<y.length;C++){let U=y[C],P=C<4?t:x,L=Math.max(0,a[A+U]-R,(a[A+2*U]-R)/2,(a[A+4*U]-R)/4)/P;I-=.125*L*L/(1+L*L)}}c[4*A+3]=255*(1-T*(1-I))}let M=new Uint8Array(2*o);for(let _=0;_<o;_++)M[2*_]=l[_],M[2*_+1]=d[_];return{bytes:c,soil:M,heights:a,burial:m,size:1280}}function Ho(r,e,t=1){let n=wn/e;return(i,s)=>{let o=(i-yt)/n-.5,a=(s-_t)/n-.5,c=Math.floor(o),l=Math.floor(a);if(c<0||l<0||c+1>=e||l+1>=e)return 0;let u=o-c,h=a-l,p=c+e*l;return((1-h)*((1-u)*r[p*t]+u*r[(p+1)*t])+h*((1-u)*r[(p+e)*t]+u*r[(p+e+1)*t]))*ee(Math.min(o,a,e-o-1,e-a-1),0,12)}}function Xc({heights:r,burial:e,size:t}){return{elevation:Ho(r,t),buriedDepth:Ho(e,t)}}function qc(r){let{bytes:e,soil:t,size:n}=r;return{...Xc(r),bytes:e,soil:t,size:n,packingAt:Ho(t,n,2)}}function on(r,e){let t=ur;ur=Xc(r);try{return e()}finally{ur=t}}function Yo(r){return on(r,()=>sp(qc(r)))}var op=768,ap=2048;function Zo(){let r=op,e=ap,t=e/r,n=r*r,i=Gt(1408),s=new Float32Array(n),o=new Uint8Array(n*4);for(let u=0;u<r;u++){let h=ht*u/r;for(let p=0;p<r;p++){let f=ht*p/r,d=p+u*r,m=1.15*Math.sin(2*f+h+.52*Math.sin(h))+1.7*Math.sin(f-h)+.35*Math.cos(3*f+2*h),v=2*f+12*h+m,g=2*f+11*h+1.2*Math.cos(f+h),y=.15+.75*ee(Math.sin(f-2*h)+.5*Math.cos(2*f+h),-.25,.9),x=(1-y)*(Math.sin(v)-.22*Math.sin(2*v))+y*(Math.sin(g)-.22*Math.sin(2*g));s[d]=1.8*x+.42*Math.cos(5*f-2*h)+.65*(i()-.5)}}for(let u=0;u<1030;u++){let h=i()*e,p=i()*e,f=.57+.58*Math.sin(ht*(h-p)/e)+(i()-.5)*1.66,d=Math.cos(f),m=Math.sin(f),v=17+i()*36,g=19+i()*32,y=4.2+i()*10,x=(i()-.45)*21,M=v+g+Math.abs(x);for(let _=Math.floor((p-M)/t);_<(p+M)/t;_++)for(let b=Math.floor((h-M)/t);b<(h+M)/t;b++){let A=b*t-h,S=_*t-p,w=(-m*A+d*S)/v;if(Math.abs(w)>=1)continue;let T=d*A+m*S-x*w*w,E=T<0?1-ee(-T,0,g*.47):1-ee(T,0,g),I=1-ee(Math.abs(T+g*.68),g*.09,g*.68);s[(_+r)%r*r+(b+r)%r]+=y*(1-ee(Math.abs(w),.12,1))*(E-.35*I)}}let a=2*e/r,c=Math.hypot(wt.x,wt.z),l=[1.5,3,5,8,12,18,28].map(u=>{let h=Math.round(wt.x*u/c),p=Math.round(wt.z*u/c);return[h,p,Math.hypot(h,p)*t*wt.y/c]});for(let u=0;u<r;u++)for(let h=0;h<r;h++){let p=h+u*r,f=(s[u*r+(h+1)%r]-s[u*r+(h+r-1)%r])/a,d=(s[(u+1)%r*r+h]-s[(u+r-1)%r*r+h])/a,m=Math.hypot(f,d,1),v=0;for(let[g,y,x]of l)v=Math.max(v,s[(u+y)%r*r+(h+g)%r]-s[p]-x);o.set([128-127*f/m,128-127*d/m,255*ee(s[p],-4.3,9.6),255*(1-ee(v,0,2.2))],4*p)}return o}function Go(r,e,t,n){if(r<0||n<=0)return 0;let i=Math.max(1,r),s=Math.hypot(i,n),o=a=>Math.atan(a/i)-i/s*Math.atan(a/s);return(o(t)-o(e))/ht}function cp(r,e,t){let n=Go(t,-r,7200-r,3570-e),i=Go(-r,-9800-t,-t,3570-e),s=Go(r-7200,-9800-t,-t,3570-e);return 1-.85*(n+i+s)}function lp(r,e,t){return t.set(cr(r-60,e)-cr(r+60,e),120,cr(r,e-60)-cr(r,e+60)).normalize()}function up(r,e){if(e.count!==r.count)return;let t=Zc(r,e);return e.shapeHash===void 0||Fc(t.position,t.normal)===e.shapeHash?t:void 0}function Yc(r,e){return(e&&up(r,e))??Zc(r)}function Zc(r,e){let{count:t,rows:n,zs:i,triangles:s}=r,o=e?Bc(e.channels):void 0,a=e?.shapeHash!==void 0?new cs:void 0,c=new Float32Array(t*3),l=new Float32Array(t*3),u=new Float32Array(t*3),h=new Float32Array(t*2),p=new Float32Array(t*2),f=new Float32Array(t),d=t>65535?new Uint32Array(s*3):new Uint16Array(s*3),m=new pe,v=new D,g=0,y=0,x=0;for(let M=0;M<n.length;M++){let _=n[M],b=i[M],A=g;a?.beginRow(_,b);let S=a?.height??new Zn,w=a?.normalX??new Zn,T=a?.normalZ??new Zn;for(let E of _){let I=g*3,R=g*2,C;if(o){let U=a?Gc(E,b):0;C=o.value(0,a?S.predict()+U:S.predict()),S.push(C-U);let P=o.value(1,w.predict()),L=o.value(2,T.predict());w.push(P),T.push(L);let V=o.normalY(P,L);v.set(P,V.y,L),c[I+1]=C,V.sourceHeight&&(C=sn(E,b))}else C=sn(E,b),c[I+1]=C,lp(E,b,v);c[I]=E,c[I+2]=b,h[R]=(E+.14*b+120*Math.sin(b/1600))/1150,h[R+1]=(b-.14*E+170*Math.sin(E/1050)+110*Math.sin(b/2100))/1150,p[R]=(E-yt)/wn,p[R+1]=(b-_t)/wn,f[g]=cp(E,C,b),Wc(E,b,C,m).toArray(u,I),v.toArray(l,I),g++}if(M>0){let E=n[M-1],I=0,R=0;for(;I+1<E.length||R+1<_.length;){let C=E[I+1]??1/0,U=_[R+1]??1/0;C<=U&&(d[y++]=x+I,d[y++]=A+R,d[y++]=x+I+1,I++),U<=C&&(d[y++]=x+I,d[y++]=A+R,d[y++]=A+R+1,R++)}}x=A}return{indices:d,position:c,uv:h,yardUV:p,sky:f,color:u,normal:l}}function Oc(r,e){return e>10500&&e<22500&&r>-13600&&r<1e3}function $o(){let r=new Qi({side:pi,vertexColors:!0,roughness:.5,anisotropy:.76,ior:1.46}),e=yc();e.apply(r),r.addEventListener("dispose",()=>e.chart.dispose()),r.name="Weathered beach grass";let t=new kt({map:Xn("coast-marram.webp"),side:pi,vertexColors:!0,alphaTest:.47,roughness:.94});return t.name="Marram \xB7 tangled leaves and dry seed heads",e.apply(t,!0),{material:r,dryGrass:t,...Lo(r)}}function $c(r=$o()){let{material:e,dryGrass:t}=r,n=new Ze;n.name="Coast \xB7 marram grass";let i=new pe,s=new pe,o=new pe,a=Gt(69721),c=new Map,l=new Map,u=[[.001,.244,.13],[.247,.62,.386],[.624,.999,.74]];function h(y,x,M,_,b,A,S){let[w,T,E]=u[Math.floor(a()*u.length)],I=(320+250*a())*b,R=I*(T-w)*3*(.92+.2*a()),C=(E-w)/(T-w),U=Math.cos(A),P=Math.sin(A),L=.66+.29*a(),V=.24+.28*a();if(Oc(x,_))return;let F=l.get(y)??{position:[],normal:[],uv:[],color:[],index:[]};l.set(y,F);let O=F.position.length/3;for(let B=0;B<3;B++)for(let z=0;z<4;z++){let N=z/3,H=B/2,q=N-C,se=R*q*(.51+.49*H),Y=I*(V*q*q+.13*H*H+.12*q*H);F.position.push(x+U*se-P*Y,M+I*(H-.17-.18*q*q),_+P*se+U*Y);let re=new D(U*q*.79,.86+.12*H,P*q*.79+.12).normalize();F.normal.push(re.x,re.y,re.z),F.uv.push(w+(T-w)*N,H);let ne=L*(.61+.39*H);if(F.color.push(ne*(1-.48*S),ne*(.92-.03*S),ne*(.74-.35*S)),B<2&&z<3){let ge=O+B*4+z;F.index.push(ge,ge+1,ge+4,ge+4,ge+1,ge+5)}}}function p(y,x,M,_,b){let A=a()*ht,S=.28+.39*Math.cos(A),w=.1+.33*Math.sin(A),T=(435+280*a())*b,E=[[0,1.1],[.55,.9],[.79,.8],[.81,2.4],[.85,3.9],[.9,3.6],[.96,2.4],[1,.22]],I=y.position.length/3,R=new pe().setHex(a()<.5?12821350:13745289);for(let C=0;C<E.length;C++){let[U,P]=E[C],L=x+S*T*U*U,V=_+w*T*U*U,F=M+T*(U-.09*U*U);for(let O=0;O<3;O++){let B=O*ht/3+A,z=(C<3?.56:1)*(.74+.13*O);if(y.position.push(L+b*P*Math.cos(B),F,V+b*P*Math.sin(B)),y.color.push(R.r*z,R.g*z,R.b*z),C){let N=I+C*3+O,H=I+C*3+(O+1)%3;y.index.push(N-3,N,H-3,H-3,N,H)}}}}function f(y,x,M,_){let b=Gt((Math.imul(Math.round(x),73856093)^Math.imul(Math.round(M),19349663))>>>0),A=16+Math.floor(32*b());for(let S=0;S<A;S++){let w=ht*b(),T=Math.cos(w),E=Math.sin(w),I=18+54*b(),R=x+_*I*T,C=M+_*I*E,U=xi(R,C)-15,P=_*(115+300*b()),L=_*(43+125*b()),V=_*(3+68*b()),F=(b()-.5)*P*.45,O=_*(1.3+1.5*b()),B=b()*2-1,z=.68+.62*b(),N=b(),H=y.position.length/3,q=xi(R+T*P-E*F,C+E*P+T*F)+V;for(let se=0;se<=4;se++){let Y=se/4,re=P*(.33*Y+.67*Y*Y),ne=F*Y*Y,ge=R+T*re-E*ne,Le=C+E*re+T*ne,me=(1-Y)*U+Y*q+4*Y*(1-Y)*L,Ae=O*(1-.96*Y*Y),k=w+B*Y,W=z*(.48+.52*Math.sin(Y*1.75));for(let G of[-1,1])y.position.push(ge-G*Math.sin(k)*Ae,me+G*Ae*.44,Le+G*Math.cos(k)*Ae),y.color.push((.27+.18*N)*W,(.21+.085*N)*W,(.1+.034*N)*W);if(se){let G=H+2*se;y.index.push(G-2,G,G-1,G-1,G,G+1)}}}}function d(y,x,M,_,b,A=!1){if(!A&&(Math.hypot(y+6460,x-19140)<3500||Math.hypot(y+9e3,x-21500)<2850))return;M*=1-.57*kc(y,x);let S=`${Math.floor(y/6800)}:${Math.floor(x/6500)}`,w=c.get(S)??{position:[],color:[],index:[]};c.set(S,w);let T=xi(y,x)-24,E=a(),I=a()*.014,R=Z.clamp(.48+.27*Math.sin(y/440+x/810)+.52*(a()-.4),0,1),C=(a()-.5)*1.65,U=Oc(y,x),P=Gt((Math.imul(Math.round(y),19349663)^Math.imul(Math.round(x),83492791))>>>0),L=U?Array.from({length:4+Math.floor(4*P())},()=>{let F=ht*P(),O=M*(14+69*P());return[O*Math.cos(F),O*Math.sin(F)]}):[];h(S,y,T,x,M,C,R),b&&h(S,y+M*(72+a()*72),T,x+M*(a()-.5)*106,M*(.69+.27*a()),C+1.14,R),_=Math.ceil(_*(b?1.3:.55));for(let F=0;F<_;F++){let O=a()*ht,B=Math.sqrt(a())*160*M,z=Math.cos(O),N=Math.sin(O),H=L.length?L[F%L.length]:void 0,q=y+(H?H[0]+.14*B*z:B*z),se=x+(H?H[1]+.14*B*N:B*N),Y=xi(q,se)-36,re=a()<.48+.29*E,ne=b&&re&&a()<.32,ge=(225+455*a())*M*(re?.86:1),Le=(1.1+1.65*a())*M*(U?1.34:1),me=(z*(.25+a()*.77)+.38)*ge,Ae=(N*(.3+a()*.54)+.15)*ge,k=a()*1.9-.95,W=O+a()*.9-.45,G=(re?.4:.19)+a()*(re?.5:.38),Q=w.position.length/3,$=.75+.45*a(),ue=b&&!re,oe=U?P()>.22+.59*R:re;i.setHex(oe?8482887:4544304).multiplyScalar($),s.setHex(oe?ne?12297589:14797702:U?11056733:12041079).multiplyScalar($),s.g+=I*.32;let _e=U?5:b?3:2,ie=ue?3:2;for(let fe=0;fe<=_e;fe++){let ce=fe/_e,Ie=W+ce*k,ze=-Math.sin(Ie),ve=Math.cos(Ie),le=q+me*(ne?1.38*ce:ce*ce),ae=se+Ae*(ne?1.38*ce:ce*ce),Ce=ne?xi(le,ae)-7+M*(28+58*Math.sin(ce*Math.PI)):Y+ge*(ce-G*ce*ce*ce),we=Le*(1-.97*ce*ce),Ge=.27*we;if(o.copy(i).lerp(s,.1+.89*ee(ce,.1,.82)),w.position.push(le+ze*we,Ce,ae+ve*we),w.color.push(o.r*.86,o.g*.86,o.b*.86),ue&&(w.position.push(le+Math.cos(Ie)*Ge,Ce+.3*we,ae+Math.sin(Ie)*Ge),w.color.push(o.r*1.12,o.g*1.12,o.b*1.12)),w.position.push(le-ze*we,Ce,ae-ve*we),w.color.push(o.r,o.g,o.b),fe>0){let he=Q+ie*fe,be=he-ie;w.index.push(be,he,be+1,be+1,he,he+1),ue&&w.index.push(be+1,he+1,be+2,be+2,he+1,he+2)}}}let V=Math.floor(b?_*(.045+.055*E):_*.025);for(let F=0;F<V;F++)p(w,y+(a()-.5)*240*M,T,x+(a()-.5)*240*M,M);U&&f(w,y,x,M)}let m=[[-5400,4200,3300,2900,54],[-8500,9500,3200,4e3,42],[-4400,-2300,3e3,7500,75],[-6800,-10500,7800,4500,95],[-14500,1400,6200,10800,57],[9400,4200,5600,7500,54],[13700,-8700,6500,5300,70],[4e3,-14e3,6700,3200,68],[23e3,-5600,6e3,6900,36],[-20500,-13700,6900,4200,47],[-9500,18800,5500,2800,34]];for(let[y,x,M,_,b]of m)for(let A=0;A<b;A++){let S=ht*a(),w=Math.sqrt(a()),T=y+M*w*Math.cos(S),E=x+_*w*Math.sin(S);if(T>-1150&&T<7900&&E<1450&&E>-10200||Math.abs(T-Sn(E))<1650||E<zc(T)+1600)continue;let I=T>-11500&&T<7e3&&E>-5800&&E<14300,R=.5+.52*a()+.24*(1-w);d(T,E,R,I?23+Math.floor(19*a()):10+Math.floor(11*a()),I),I&&a()<.44&&d(T+130+160*a(),E+80*a(),R*.69,12,!0)}let v=[[-4750,3870,1620,720,31],[-4440,2420,1360,880,23],[-3130,1420,1230,580,26],[-1930,160,970,610,25],[-720,-1050,810,530,26],[-590,-2960,1060,490,21],[-4350,-3890,2e3,1040,23],[-6850,5590,1640,1040,24],[-6450,10500,1930,1050,33],[-7300,13220,1680,920,30],[-7950,14850,1240,790,20]];function g(y,x,M,_,b){for(let A=0;A<b;A++){let S=ht*a(),w=Math.sqrt(a()),T=y+M*w*Math.cos(S)+.06*_*Math.sin(S),E=x+_*w*Math.sin(S);if(T>-170&&E<300)continue;let I=.55+.48*(1-w)+.34*a();d(T,E,I,32+Math.floor(29*a()),!0),A%3===0&&d(T+110*I,E-120*I,I*.78,25,!0)}}for(let y of v)g(...y);a=Gt(2985112627),g(-4960,6100,1580,780,62),g(-4450,7700,990,870,44),g(-5210,9540,1230,630,37),a=Gt(4021571886);for(let[y,x,M,_,b,A]of[[-4070,7870,330,260,8,.45],[-3250,4350,410,290,9,.58],[-1190,680,320,270,11,.66],[-620,-280,220,200,9,.78],[-360,-860,330,290,15,.74],[-255,-250,130,165,8,.49],[-185,150,180,115,6,.34],[2550,12840,760,330,9,.59],[820,15850,620,210,12,.62],[210,16980,330,450,10,.55],[-1850,20050,700,420,14,.65],[-2760,21550,440,590,7,.48],[1470,14510,410,255,10,.59],[150,17710,470,270,11,.67],[-2410,21310,580,280,8,.58]])for(let S=0;S<b;S++){let w=ht*a(),T=Math.sqrt(a()),E=y+M*T*Math.cos(w),I=x+_*T*Math.sin(w);E>-85&&I<80||d(E,I,A*(1.24-.47*T),28+Math.floor(24*a()),!0,!0)}a=Gt(46281183);for(let[y,x,M,_]of Vc)for(let b=0;b<M;b++){let A=y+(a()+a()-1)*_,S=ls(A,!!x)+(a()+a()-.89)*1150,w=.41+.34*a();d(A,S,w,9,!1);for(let T=0;T<3;T++)d(A+(a()-.5)*460,S+(a()-.5)*310,w*(.48+.4*a()),5,!1)}for(let y of c.values()){let x=new Ne().setIndex(y.index);x.setAttribute("position",new te(y.position,3)),x.setAttribute("color",new te(y.color,3)),x.computeVertexNormals(),os(x);let M=new de(x,e);M.castShadow=!0,M.receiveShadow=!0,n.add(M)}for(let y of l.values()){let x=new Ne().setIndex(y.index);x.setAttribute("position",new te(y.position,3)),x.setAttribute("normal",new te(y.normal,3)),x.setAttribute("uv",new te(y.uv,2)),x.setAttribute("color",new te(y.color,3));let M=new de(x,t);M.castShadow=!0,M.receiveShadow=!0,n.add(M)}return n.add(...Mc(xi,Gt(108163),e,r)),n}async function Jo(r){if(!r.ok)throw new Error("Cannot read coast terrain");let e=r.body&&typeof DecompressionStream<"u"?new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()):vc(new Uint8Array(await r.arrayBuffer()));return Nc(e)}async function Jc(r){return Jo(await fetch(r))}function us(r,e=!1){let t=r[0].index!==null,n=new Set(Object.keys(r[0].attributes)),i=new Set(Object.keys(r[0].morphAttributes)),s={},o={},a=r[0].morphTargetsRelative,c=new Ne,l=0;for(let u=0;u<r.length;++u){let h=r[u],p=0;if(t!==(h.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let f in h.attributes){if(!n.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have compatible attributes; make sure "'+f+'" attribute exists among all geometries, or in none of them.'),null;s[f]===void 0&&(s[f]=[]),s[f].push(h.attributes[f]),p++}if(p!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of attributes."),null;if(a!==h.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let f in h.morphAttributes){if(!i.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+".  .morphAttributes must be consistent throughout all geometries."),null;o[f]===void 0&&(o[f]=[]),o[f].push(h.morphAttributes[f])}if(e){let f;if(t)f=h.index.count;else if(h.attributes.position!==void 0)f=h.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". The geometry must have either an index or a position attribute"),null;c.addGroup(l,f,u),l+=f}}if(t){let u=0,h=[];for(let p=0;p<r.length;++p){let f=r[p].index;for(let d=0;d<f.count;++d)h.push(f.getX(d)+u);u+=r[p].attributes.position.count}c.setIndex(h)}for(let u in s){let h=Kc(s[u]);if(!h)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" attribute."),null;c.setAttribute(u,h)}for(let u in o){let h=o[u][0].length;if(h===0)break;c.morphAttributes=c.morphAttributes||{},c.morphAttributes[u]=[];for(let p=0;p<h;++p){let f=[];for(let m=0;m<o[u].length;++m)f.push(o[u][m][p]);let d=Kc(f);if(!d)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" morphAttribute."),null;c.morphAttributes[u].push(d)}}return c}function Kc(r){let e,t,n,i=-1,s=0;for(let l=0;l<r.length;++l){let u=r[l];if(e===void 0&&(e=u.array.constructor),e!==u.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=u.itemSize),t!==u.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=u.normalized),n!==u.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(i===-1&&(i=u.gpuType),i!==u.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;s+=u.count*t}let o=new e(s),a=new Be(o,t,n),c=0;for(let l=0;l<r.length;++l){let u=r[l];if(u.isInterleavedBufferAttribute){let h=c/t;for(let p=0,f=u.count;p<f;p++)for(let d=0;d<t;d++){let m=u.getComponent(p,d);a.setComponent(p+h,d,m)}}else o.set(u.array,c);c+=u.count*t}return i!==void 0&&(a.gpuType=i),a}var hr=new D;function Tt(r,e,t,n,i,s){let o=2*Math.PI*i/4,a=Math.max(s-2*i,0),c=Math.PI/4;hr.copy(e),hr[n]=0,hr.normalize();let l=.5*o/(o+a),u=1-hr.angleTo(r)/c;return Math.sign(hr[t])===1?u*l:a/(o+a)+l+l*(1-u)}var hs=class r extends ct{constructor(e=1,t=1,n=1,i=2,s=.1){let o=i*2+1;if(s=Math.min(e/2,t/2,n/2,s),super(1,1,1,o,o,o),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:n,segments:i,radius:s},o===1)return;let a=this.toNonIndexed();this.index=null,this.attributes.position=a.attributes.position,this.attributes.normal=a.attributes.normal,this.attributes.uv=a.attributes.uv;let c=new D,l=new D,u=new D(e,t,n).divideScalar(2).subScalar(s),h=this.attributes.position.array,p=this.attributes.normal.array,f=this.attributes.uv.array,d=h.length/6,m=new D,v=.5/o;for(let g=0,y=0;g<h.length;g+=3,y+=2)switch(c.fromArray(h,g),l.copy(c),l.x-=Math.sign(l.x)*v,l.y-=Math.sign(l.y)*v,l.z-=Math.sign(l.z)*v,l.normalize(),h[g+0]=u.x*Math.sign(c.x)+l.x*s,h[g+1]=u.y*Math.sign(c.y)+l.y*s,h[g+2]=u.z*Math.sign(c.z)+l.z*s,p[g+0]=l.x,p[g+1]=l.y,p[g+2]=l.z,Math.floor(g/d)){case 0:m.set(1,0,0),f[y+0]=Tt(m,l,"z","y",s,n),f[y+1]=1-Tt(m,l,"y","z",s,t);break;case 1:m.set(-1,0,0),f[y+0]=1-Tt(m,l,"z","y",s,n),f[y+1]=1-Tt(m,l,"y","z",s,t);break;case 2:m.set(0,1,0),f[y+0]=1-Tt(m,l,"x","z",s,e),f[y+1]=Tt(m,l,"z","x",s,n);break;case 3:m.set(0,-1,0),f[y+0]=1-Tt(m,l,"x","z",s,e),f[y+1]=1-Tt(m,l,"z","x",s,n);break;case 4:m.set(0,0,1),f[y+0]=1-Tt(m,l,"x","y",s,e),f[y+1]=1-Tt(m,l,"y","x",s,t);break;case 5:m.set(0,0,-1),f[y+0]=Tt(m,l,"x","y",s,e),f[y+1]=1-Tt(m,l,"y","x",s,t);break}}static fromJSON(e){return new r(e.width,e.height,e.depth,e.segments,e.radius)}};function Re(r,e,t,n,i,s,o,a){let c=new de(new ct(s,o,a),e);return c.position.set(t,n,i),r.add(c),c}function yi(r,e,t,n,i,s,o,a,c){let l=new de(new hs(s,o,a,1,c),e);return l.position.set(t,n,i),r.add(l),l}function Ko(r,e,t,n,i,s=i){let o=new D(...n).sub(new D(...t)),a=Re(r,e,(t[0]+n[0])/2,(t[1]+n[1])/2,(t[2]+n[2])/2,i,o.length(),s);return a.quaternion.setFromUnitVectors(new D(0,1,0),o.normalize()),a}function jc(r,e={}){r.updateMatrixWorld(!0);let t=new Map,n=new Set,i=new Ze;i.name=r.name,r.traverse(s=>{if(s.name.startsWith("focus.")){let l=new Lt;l.name=s.name,s.getWorldPosition(l.position),i.add(l)}if(!(s instanceof de))return;let o=s.material,a=s.geometry.index&&!e.keepIndices?s.geometry.toNonIndexed():new Ne().copy(s.geometry);a.applyMatrix4(s.matrixWorld),a.clearGroups();let c=o.userData.tile;if(c){let l=a.getAttribute("position"),u=a.getAttribute("normal"),h=a.getAttribute("uv");for(let p=0;p<l.count;p++){let f=Math.abs(u.getX(p)),d=Math.abs(u.getY(p)),m=Math.abs(u.getZ(p));d>f&&d>m?h.setXY(p,l.getX(p)/c[0],l.getZ(p)/c[1]):h.setXY(p,(f>m?l.getZ(p):l.getX(p))/c[0],l.getY(p)/c[1])}}t.has(o)||t.set(o,[]),t.get(o).push(a),n.add(s.geometry)});for(let[s,o]of t){let a=e.keepIndices?hp(o):us(o),c=new de(a,s);c.castShadow=!s.transparent,c.receiveShadow=!0,i.add(c),o.forEach(l=>l.dispose())}return n.forEach(s=>s.dispose()),i}function hp(r){if(!r.some(a=>a.index))return us(r);let e=r.reduce((a,c)=>a+c.attributes.position.count,0),t=r.reduce((a,c)=>a+(c.index?.count??c.attributes.position.count),0),n=e<=65535?new Uint16Array(t):new Uint32Array(t),i=0,s=0;for(let a of r){let c=a.index?.array,l=a.attributes.position.count;if(c)for(let u=0;u<c.length;u++)n[s++]=i+c[u];else for(let u=0;u<l;u++)n[s++]=i+u;i+=l,a.setIndex(null)}let o=us(r);return o.setIndex(new Be(n,1)),o}var At={cols:2,rows:3,samplesU:4,samplesV:3,margin:.065,tile:112,range:2.5},Ht={cols:6,rows:8,samplesU:2,samplesV:2,margin:.11,tile:64,range:2.5,fullSphere:!0},Et={size:1024,grid:16,gutter:4,range:4},Qc=`
  float sheetReflectance(float cosine) {
    const float index=1.52;
    float inside=sqrt(1.-(1.-cosine*cosine)/(index*index));
    float perpendicular=(cosine-index*inside)/(cosine+index*inside);
    float parallel=(index*cosine-inside)/(index*cosine+inside);
    float s=perpendicular*perpendicular,p=parallel*parallel;
    return s/(1.+s)+p/(1.+p);
  }`,fp=`
  uniform sampler2D upperRadiance;
  varying vec2 paneUV,paneCell;
  vec3 upperTile(vec2 probe,vec2 angle,float broad) {
    const vec2 grid=vec2(${Ht.cols*Ht.samplesU}.,${Ht.rows*Ht.samplesV}.);
    vec2 atlas=vec2(textureSize(upperRadiance,0));
    vec2 pixels=vec2(1.,.5)*(atlas.x/grid.x);
    vec2 origin=probe*pixels;
    if(broad>.5){
      float sharpHeight=grid.y*pixels.y;
      if(atlas.y<2.*sharpHeight){
        pixels*=.5;
        vec2 cell=floor(probe+.5);
        float index=cell.y*grid.x+cell.x;
        float across=2.*grid.x;
        origin=vec2(mod(index,across)*pixels.x,sharpHeight+floor(index/across)*pixels.y);
      }else{
        origin.y+=sharpHeight;
      }
    }
    vec2 p=angle*pixels-.5;
    float y=clamp(p.y,0.,pixels.y-1.)+.5;
    // Bilinear wrapping within this panorama, including at its longitude seam.
    float x=floor(p.x);
    vec3 a=texture2D(upperRadiance,(origin+vec2(mod(x,pixels.x)+.5,y))/atlas).rgb;
    vec3 b=texture2D(upperRadiance,(origin+vec2(mod(x+1.,pixels.x)+.5,y))/atlas).rgb;
    return ${Ht.range}*mix(a,b,fract(p.x));
  }
  vec3 upperReflection(vec3 ray,float broad) {
    vec2 angle=.5+vec2(atan(-ray.z,-ray.x)/(2.*PI),asin(clamp(ray.y,-1.,1.))/PI);
    vec2 f=clamp((paneUV-${Ht.margin})/${1-2*Ht.margin},0.,1.);
    vec2 base=paneCell*2.;
    return mix(mix(upperTile(base,angle,broad),upperTile(base+vec2(1.,0.),angle,broad),f.x),
      mix(upperTile(base+vec2(0.,1.),angle,broad),upperTile(base+vec2(1.),angle,broad),f.x),f.y);
  }
  ${Qc}
`,dp=`
  uniform sampler2D westRadiance;
  varying vec2 paneUV, paneCell;
  vec3 readWestLight(vec2 probe, vec2 angle, float film) {
    const vec2 grid=vec2(${At.cols*At.samplesU}.,${At.rows*At.samplesV}.);
    float pixels=float(textureSize(westRadiance,0).x)/(grid.x*2.);
    vec2 texel=clamp(angle*pixels,vec2(.5),vec2(pixels-.5))/pixels;
    return ${At.range}*texture2D(westRadiance,
      (probe+texel+vec2(film*grid.x,0.))/vec2(grid.x*2.,grid.y)).rgb;
  }
  vec3 westReflection(vec3 ray, float film) {
    // Outward is -X, image right is -Z, up is +Y. Each tile covers 180\xB0.
    vec2 angle=.5+vec2(atan(-ray.z,max(.00001,-ray.x)),asin(clamp(ray.y,-1.,1.)))/PI;
    const vec2 count=vec2(${At.samplesU}.,${At.samplesV}.);
    vec2 pos=clamp((paneUV-${At.margin})/${1-2*At.margin},0.,1.)*(count-1.);
    vec2 lo=floor(pos),hi=min(lo+1.,count-1.),f=fract(pos),base=paneCell*count;
    vec3 lower=mix(readWestLight(base+lo,angle,film),readWestLight(base+vec2(hi.x,lo.y),angle,film),f.x);
    vec3 upper=mix(readWestLight(base+vec2(lo.x,hi.y),angle,film),readWestLight(base+hi,angle,film),f.x);
    return mix(lower,upper,f.y);
  }
  ${Qc}
`;var fs=12288;var ds=[760,2160,2750],jo=[[155,102],[1390,105],[2760,116]];function Qo(r,e,t,n){let i=Z.smoothstep,s=.16+.72*i(r,.1,.9)+.075*Math.sin(e/485+.4),o=1-.63*i(t,2520,2930);if(n==="board")for(let[a,c]of jo){let l=a-c/2-t;if(l>=-c&&l<220){let u=112+72*r+20*Math.sin(e/170);o*=.13+.87*i(l,5,u)}}return Z.clamp(s*o*(n==="stile"?.77:n==="rail"?.86:1),0,1)}var ea=[{at:670,sign:1,lower:!0},{at:3381,sign:-1,lower:!1},{at:3619,sign:1,lower:!1},{at:6330,sign:-1,lower:!0}],pp=`
  float rustOnTimber(vec3 mm,float pore){
    if(mm.z<25.||mm.z>148.)return 0.;
    float rust=0.;
    ${ea.map(({at:r,sign:e,lower:t})=>`
    if(abs(mm.x-${r}.)<67.){
      float down=-1.;
      ${ds.filter((n,i)=>t||i!==0).map(n=>`
      if(down<0. && mm.y<=${n-45}.)down=${n-45}.-mm.y;`).join("")}
      if(down>=0. && down<630.){
        float trail=(mm.x-${r}.)*${e}.+38.+2.3*sin(down/67.)+1.1*sin(down/24.+.4)+2.*(pore-.5);
        float t=down/630.;
        float fringe=exp(-pow(abs(trail)/(11.-5.*t),2.));
        float core=exp(-pow(abs(trail)/(3.6-1.8*t),2.));
        float second=exp(-pow(abs(trail-18.+2.*sin(down/93.))/3.5,2.));
        rust=(.50*fringe+.49*core+.35*second*(1.-smoothstep(.12,.58,t)))*(1.-smoothstep(.12,1.,t))*(.86+.18*pore);
      }
    }`).join("")}
    return clamp(rust,0.,1.);
  }
`;var mp={left:ye.left-32,back:ye.head-32,spanX:ye.right-ye.left+64,spanZ:ye.workingToe-ye.head+64};var gp=65536,Ty=100*gp*257;function el(r){let e=r.getAttribute("position"),t=r.getAttribute("normal"),n=new Float32Array(e.count*3);for(let i=0;i<e.count;i++){let s=e.getX(i),o=e.getY(i),a=e.getZ(i),c=t.getZ(i)>.3&&a>-170&&a<520&&s>-80&&s<7080,l=Math.abs(t.getX(i))>.3&&(Math.abs(s)<130||Math.abs(s-7e3)<130)&&a<130&&a>-9760,u=Math.exp(-Math.max(0,o-65)/740),h=c?3090:l?3200:0,p=h-o,f=c?350:221,d=c?425-s:-vp-a,m=c?6575-s:-a,v=0;if(h&&p>0){let x=Math.hypot(f,p),M=Math.atan2(d,p)-p/x*Math.atan2(d,x);v=(Math.atan2(m,p)-p/x*Math.atan2(m,x)-M)/Math.PI}let g=1-Math.abs(t.getY(i)),y=u*g;n[3*i]=1+.145*y-v*.35,n[3*i+1]=1+.035*y-v*.43,n[3*i+2]=1-.105*y-v*.54}r.setAttribute("coastIndirect",new Be(n,3))}var vp=9500;function tl(){return xp(r=>new kt(r),null,null)}function xp(r,e,t){let n=(y,x,M=!1)=>r({color:y,roughness:x,map:e,bumpMap:e,bumpScale:1.05,vertexColors:M},M?"cedar":"plain"),i=n(14208186,.87);i.userData.tile=[420,550];let s=r({map:t,bumpMap:e,bumpScale:.68,roughness:.81},"paint"),o=n(12630182,.87),a=n(15326402,.79);o.userData.tile=[450,550];let c=n(8549477,.9);c.userData.tile=[450,550];let l=r({name:"Coast \xB7 launch ramp boards",map:e,bumpMap:e,bumpScale:.68,color:15327700,roughness:.94,vertexColors:!0},"deck");l.userData.coastBake="ramp-boards";let u=r({name:"Coast \xB7 slipway framing",color:8618359,map:e,bumpMap:e,bumpScale:.85,roughness:.94},"sillWood");u.userData.coastBake="wood";let h=r({name:"Coast \xB7 loose quartz and shell grit",vertexColors:!0,roughness:.94},"plain");h.userData.coastBake="strand";let p=n(14277076,.88,!0);p.name="Coast \xB7 split cedar siding";let f=r({name:"Coast \xB7 weathered window sill",map:e,bumpMap:e,bumpScale:.78,color:12432803,roughness:.82},"sillWood"),d=r({name:"Coast \xB7 lookout joinery",color:12629668,map:e,bumpMap:e,bumpScale:.82,roughness:.87},"lookout");d.userData.coastBake="lookout";let m=n(9797996,.88);m.name="Coast \xB7 inner timber";let v=r({name:"Coast \xB7 loft and lookout framing",map:e,bumpMap:e,bumpScale:.64,color:14272680,roughness:.94},"loft");v.userData.coastBake="loft";let g=r({name:"Coast \xB7 chimney brick and lime mortar",vertexColors:!0,roughness:.95},"brick");return g.userData.coastBake="masonry",a.name="Coast \xB7 window sash",s.name="Coast \xB7 painted boathouse doors",s.userData.coastBake="oxide",{ramp:l,rampFrame:u,grit:h,shake:p,sillWood:f,joinery:n(13615014,.87),lookout:d,sill:r({name:"Boat sill \xB7 wheel-polished oak",map:e,bumpMap:e,bumpScale:.75,color:13351587,roughness:.91,vertexColors:!0},"sill"),eaveWood:r({color:12893873,map:e,bumpMap:e,bumpScale:1.45,roughness:.92},"saltWood"),sash:a,trim:i,door:s,fascia:o,lining:c,substrate:r({color:5721667,roughness:.98}),stone:r({color:8617327,roughness:.97}),iron:r({name:"Coast \xB7 aged strap iron",color:4342076,roughness:.68,metalness:.61},"forged"),bolt:r({name:"Coast \xB7 iron fasteners",color:5722954,roughness:.56,metalness:.67},"forged"),pivot:r({name:"Coast \xB7 burnished pivot",color:8420979,roughness:.38,metalness:.81},"pivot"),westGlass:r({name:"Coast \xB7 west window glass",transparent:!0,depthWrite:!1},"westGlass"),upperGlass:r({name:"Coast \xB7 upper sash glass",side:pi,transparent:!0,depthWrite:!1},"upperGlass"),loftWood:v,glass:r({color:15529201,roughness:.1,metalness:1,transparent:!0,opacity:.2,depthWrite:!1},"glass"),room:r({color:2435108,roughness:.95}),insideWood:m,roofEdge:r({color:6840666,roughness:.84}),brick:g}}function nl(r,e,t,n){let i=Math.max(1,Math.ceil((e.max.x-e.min.x)/t)),s=Math.max(1,Math.ceil((e.max.z-e.min.z)/t)),o=Array.from({length:i*s},()=>[]),a=g=>Z.clamp(Math.floor((g-e.min.x)/t),0,i-1),c=g=>Z.clamp(Math.floor((g-e.min.z)/t),0,s-1),l=r.getAttribute("position"),u=r.index,h=new D,p=new D,f=new D,d=new D;function m(g){h.fromBufferAttribute(l,u.getX(g)),p.fromBufferAttribute(l,u.getX(g+1)),f.fromBufferAttribute(l,u.getX(g+2))}for(let g=0;g<u.count;g+=3){if(m(g),(p.z-h.z)*(f.x-h.x)<=(p.x-h.x)*(f.z-h.z))continue;let y=a(Math.min(h.x,p.x,f.x)),x=a(Math.max(h.x,p.x,f.x)),M=c(Math.min(h.z,p.z,f.z)),_=c(Math.max(h.z,p.z,f.z));for(let b=M;b<=_;b++)for(let A=y;A<=x;A++)o[b*i+A].push(g)}let v=new Bn(new D,new D(0,-1,0));return(g,y,x)=>{v.origin.set(g,n,y);let M=-1/0;for(let _ of o[c(y)*i+a(g)])m(_),v.intersectTriangle(h,p,f,!0,d)&&d.y>M&&(M=d.y,x&&zt.getNormal(h,p,f,x));return M}}function il(r,e){let t=641931,n=()=>(t=Math.imul(t,1664525)+1013904223>>>0,t/4294967296),i=new D,s=Z.smoothstep,o=[],a=[],c=[],l=new pe,u=[11904398,12825755,12168858,13418149,8747112,13946042,10326394];function h(f,d,m,v){let g=.36+1.35*n()**1.8+(n()<.065?.88:0),y=.39+.54*n(),x=2*Math.PI*n(),M=Math.cos(x),_=Math.sin(x),b=5+Math.floor(n()*2),A=o.length/3;l.setHex(u[Math.floor(n()*u.length)]).multiplyScalar(.7+.27*n()),o.push(f+.18*g*M,d+g*(.32+.32*n()),m+.18*g*_),a.push(l.r,l.g,l.b);for(let S=0;S<b;S++){let w=2*Math.PI*(S+.21*n())/b,T=g*(.77+.31*n()),E=T*Math.cos(w),I=T*Math.sin(w)*y,R=M*E-_*I,C=_*E+M*I,U=d-(v.x*R+v.z*C)/v.y;o.push(f+R,U-.08*g,m+C);let P=.77+.23*n();a.push(l.r*P,l.g*P,l.b*P),c.push(A,A+1+(S+1)%b,A+1+S)}}for(let f of r){f.geometry.computeBoundingBox();let d=f.geometry.boundingBox,m=(d.min.x+d.max.x)/2<ye.division,v=Math.max((m?ye.workingToe:ye.shortRunJoint)-520,d.min.z),g=d.max.z-v;if(g<=0)continue;let y=nl(f.geometry,d,100,400),x=d.max.x-d.min.x,M=Math.ceil(x*g/86);for(let _=0;_<M;_++){let b=d.min.x+x*n(),A=v+g*n(),S=Xo(b,A);if(S<2)continue;let w=sn(b,A),T=it(A);if(!m&&(w<d.min.y-50||w>d.max.y+6||(T=y(b,A),!Number.isFinite(T))))continue;let E=T-w,R=Math.min(d.max.z-A,A-d.min.z)<15?49:34,C=s(S,2,21)*(1-s(E,6,R))*s(E,-6,1),U=Je(A),P=Math.abs(Math.abs((b-U.x)*U.normalScale)-xt/2);if(n()>C*(m?s(P,64,145):1))continue;let L=1+Math.floor(5*n()**1.6),V=3+11*n();for(let F=0;F<L;F++){let O=b+(n()-.5)*2*V,B=A+(n()-.5)*V,z=y(O,B,i);if(!Number.isFinite(z)||i.y<.65)continue;let N=z-sn(O,B);N<.2||N>R||h(O,z,B,i)}}}let p=new Ne().setIndex(c);return p.setAttribute("position",new te(o,3)),p.setAttribute("color",new te(a,3)),p.computeVertexNormals(),new de(p,e)}var fr=[646,1260,1980,2700,3450,3550,4270,4990,5710,6400],yp={4:{reach:-50,curl:-13,skew:18},5:{reach:59,curl:21,skew:-27},6:{reach:-95,curl:-19,skew:13},7:{reach:123,curl:17,skew:-29,check:{length:312,halfMouth:15,at:.66,lip:31}},8:{reach:46,curl:11,skew:23},9:{reach:-72,curl:-16,skew:-20,check:{length:162,halfMouth:10,at:.25,lip:-18}}},_p={reach:31,curl:-19,skew:32,check:{length:222,halfMouth:13,at:.38,lip:14}},bp={reach:-87,curl:-23,skew:-24},Ct=3680,ps=5710,na=1135,_i=ye.shortRunJoint-310,Mp=ye.shortRunJoint-108,ia=_i+600,ra=ye.shortRunJoint+115;function ta(r,e){let t=Z.smoothstep,n=Math.max(0,(ps-r)/(ps-Ct)),i=.152*Math.max(0,Math.min(e,_i)-na)*Z.clamp((ia-e)/(ia-_i),0,1),s=t(r,3690,4230)*(1-t(r,4510,5410)),o=54*t(e,ye.shortRunJoint-48,ra)*(1-.56*t(e,ra,ye.otherToe));return i*n**1.3+s*o}function rl(r){let e=new Ze,t=481902,n=()=>(t=Math.imul(t,1664525)+1013904223>>>0,t/4294967296),i=new tn([[0,-1],[4.45,-1],[4.88,-.35],[4.86,.08],[4.1,.68],[2,.97],[0,1]].map(([S,w])=>new J(S,w)),14),s=[],o=new tr(new D,new D(0,-1,0)),a=new D(0,1,0),{left:c,division:l,right:u,head:h,landingEnd:p,workingToe:f,shortRunJoint:d,otherToe:m}=ye;function v(S,w,T,E,I,R){let C=S-(R?.reach??0),U=E-T,P=n(),L=.71+.33*n(),V=.8+3.4*n(),F=n()*5,O=n()*7,B=n()*Math.PI*2,z=47+6*n(),N=n()<.4?20+91*n():0,H=.24+.49*n(),q=1.9+3.2*n(),se=n()<.6,Y=X=>{let K=Math.sin(T*.57+S*.078+X*71.31)*4711.81;return K-Math.floor(K)},re=Z.smoothstep((T+E)/2,p-60,p+510),ne=S>=l&&T>=p,ge=ne&&S<l+80,Le=ne?fr.filter(X=>X>l).map(X=>X===3550?Ct:X):fr,me=2+10*Y(104)**1.6,Ae=(Y(108)-.5)*22,k=((T+E)/2-_i-18)/105,W=Math.exp(-k*k),G=3+6*Y(114)+W*26,Q=.55+.88*Y(33),$=ne?re*(-7+16*Y(124)):0,ue=(T+E)/2,oe=(X,K)=>Math.exp(-Math.pow((ue-X)/K,2)),_e=!ne&&T>p?31*oe(2530,104)+23*oe(3270,115):0,ie=R?.check,fe=ie?.length??(I?290+155*Y(5):N),ce=ie?.at??(I?.17+.12*Y(7):H),Ie=(ie?.halfMouth??(I?6+5*Y(2):q))/U,ze=ie?!0:I?I<0:se,ve=[C,w].map((X,K)=>{let Ee=Math.min(Math.abs(X-c),Math.abs(X-u))<45,Me=Math.abs(X-l)<45;return{loss:Ee?.42+.78*Y(K+92):Me?.13+.49*Y(K+92)**2:.06+.16*Y(K+92),retreat:6+49*Y(K+4)**1.5,corner:Y(K+64)>.5?1:0,peak:.26+.53*Y(K+18),twist:(Y(K+28)-.46)*34,cup:3+8*Y(K+24),wet:.24+.76*Y(K+12)}}),le=[0,3/U,.11,.25,.42,.56,.72,.84,.94,1-3/U,1,...ve.map(X=>X.peak)];fe&&le.push(ce-Ie,ce,ce+Ie),ie&&le.push(ce-.43*Ie,ce+.39*Ie,ce-1.6/U,ce+1.6/U),le.sort((X,K)=>X-K);let ae=Je((T+E)/2),Ce=new Set([C,w]);if(R)for(let X of[5,12])Ce.add(C+X);if(ie)for(let X of[35,89,149,216])Ce.add(C+ie.length+X);for(let X of[18,44,82,145,225,350,fe])X>0&&X<(w-C)/2&&(Ce.add(C+X),Ce.add(w-X));for(let X=C+230;X<w;X+=230)Ce.add(X);if(ne)for(let X of[Ct-45,Ct,Ct+48,4270,4990,ps])X>C&&X<w&&Ce.add(X);for(let X of[-1,1])for(let K of[-216,-146,-74,0,74,146,216]){let Ee=ae.x+X*xt/(2*ae.normalScale)+K;Ee>C&&Ee<w&&Ce.add(Ee)}let we=[...Ce].sort((X,K)=>X-K);function Ge(X,K){let Ee=Je(K),Me=Math.abs(Math.abs((X-Ee.x)*Ee.normalScale)-xt/2);return Math.exp(-((Me/(79+8*P))**2))}let he=Z.smoothstep,be=X=>1-he(X-C,fe-32,fe+214),He=X=>1.9*Math.sin((X-C)/73+B)+.8*Math.sin((X-C)/31-.4*B);function Ke(X,K){let Ee=X-C<w-X,Me=ve[Ee?0:1],Fe=Math.max(0,Math.min(X-C,w-X)),Pe=1-he(Fe,0,260),qe=1-he(Fe,0,465),Oe=1-he(Math.abs(K-Me.corner),.012,.39),Ue=1-he(Math.abs(K-Me.peak),.015,.26),Rt=ge&&Ee?re*Pe*(6+35*Y(115))*(.21+.79*Oe+.23*Ue):0,En=re*Pe*Me.loss*(Me.retreat*(.23+.77*Oe)+24*Ue+4*(1+Math.sin(K*36+B)))+Rt,Cn=Math.max(0,1-Math.abs(K-ce)/Ie),Ot=fe*(ie?Cn**(K<ce?1.35:.71):Cn),Rn=1-he(K,ce-Ie,ce+Ie),Si=ie&&Ee?Pe*.25*ie.length*Rn:0,Wt=Ee===ze?Ot*(1-he(Fe,0,2*fe+195)):0,$n=ie?.lip??(I?21+12*Y(47):0),gr=Ee===ze?(1-he(Fe,0,fe+78))*Rn*$n:0,In=Ee&&R?Pe*R.skew*(K-.5):0,It=re*Me.wet*(.64*qe+.36*Pe*(Oe+Ue)),wi=re*(Pe*Me.twist*(K-.4)+qe*Me.cup*(2*K-1)**2)+gr;return{inset:(Ee?1:-1)*(En+Wt)+In+Si,lift:wi,finish:It}}function je(X,K,Ee){let Me=(X-C)/(w-C),Fe=Ke(X,K),Pe=X-C,qe=R?(1-he(Math.abs(K-ve[0].corner),.04,.54))*(.55+.45*Y(67)):0,Oe=R&&Ee?(3+13*qe)*(1-he(Pe,0,71)):0,Ue=X+Fe.inset+Oe,Rt=re*(1-he(Math.min(K,1-K),0,.25))*(K<.5?1:-1)*(1+4*P+3.6*Math.sin(B+X/146)+2.1*Math.sin(X/53+.4))*he(Math.abs(Ue-ae.x),770,1340),En=ie?be(Ue):0,Cn=ie?He(Ue):0,Ot=T+K*U+1.1*Math.sin(B+2.8*Me)+.8*(2*K-1)*Math.sin(B+6.2*Me)+Rt+En*Cn*(1-he(Math.abs((K-ce)*U),9,32)),Rn=K===0||K===1,Si=R?(2.5+7.5*qe)*(1-he(Pe,0,15)):0,Wt=Ot-(T+U*ce+En*Cn),$n=En*(1-he(Math.abs(Wt),.65,5.2))*3.8,gr=Ee?z+$-(Rn?1.7:0):(Rn?3.2:0)+Si+$n,In=he(Math.abs((Ue-ae.x)*ae.normalScale),xt/2+60,xt/2+380),It=1/0;for(let ml of Le)It=Math.min(It,Math.abs(Ue-ml));let wi=re*(.5+4.9*P)*he(It,40,310),cl=it(Ot)-1.8+P*3.6+V*(2*K-1)**2+1.6*Math.sin((Ue-C)/760+B)-5.8*Ge(Ue,Ot),xa=ge?.6+.4*he(Ue,C+68,Ct):1,ll=re*he(Ue,2930,3350)*he(It,10,158)*xa*(me*(2*K-1)**2+Ae*(K-.5)),ul=ge?G*he(Ot,1360,2130)*(1-he(Ue,C+15,Ct-18))*(.62+.38*(Y(117)>.5?K:1-K)):0,hl=R?R.curl*(1-he(Ue,C,Ct-9))*(.42+.58*(R.skew>0?K:1-K)):0,fl=ne?ta(Ue,Ot):0,dl=he(Math.abs(Math.abs((Ue-ae.x)*ae.normalScale)-xt/2),94,253),pl=_e*dl*he(It,9,160)*(.28+.72*he(Ue,1350,3220))*he(K,.38,.94);return[Ue,cl+fl+$+ul+hl+pl+In*(Fe.lift*xa*he(It,8,82)-wi+ll)-gr,Ot]}let bt=[],st=[],da=[],xs=[],pa=[],ma=[],ys=[];function ga(X,K,Ee){let[Me,Fe,Pe]=X,qe=Z.clamp((Pe-T)/U,0,1),Oe=Ke(Me,qe).finish,Ue=Je(Pe),Rt=Math.sign(Me-Ue.x),En=(Me-Ue.x)*Ue.normalScale-Rt*xt/2,Cn=(19*Math.sin(Pe/545)+14*Math.sin(Pe/274+Rt))*he(Pe,h,p+600),Ot=99+31*P+11*Math.sin(Pe/893+Rt),Rn=K?Math.exp(-(((En-Cn)/Ot)**2)):0,Si=he(Math.min(qe,1-qe)*U,0,20),Wt=Rn*(.55+.45*Si)*(.71+.29*Y(63));bt.push(...X);let $n=Fe-it(Pe)-(ne?ta(Me,Pe)+$:0);Ee==="sawn"?st.push(F+(Pe-T)/440,O+$n/345):st.push(F+(Pe-T+(K?0:$n))/455,O+(Me-C)/685);let In=L*Q*(Ee==="sawn"?.78:1)*(1+.38*Wt)+.17*Wt;da.push(In*(1.035-.057*Q+.055*Wt),In*(.97+.035*P),In*(.895+.089*Q+.03*P-.047*Wt)),xs.push(Wt);let It=K&&ie?be(Me):0,wi=K&&ie?Pe-(T+U*ce+It*He(Me)):0;ma.push(Math.min(1,(Ee==="split"?Oe*.64:Oe)+(Ee==="sawn"?.24:0)),Y(17),wi,It),pa.push(Ee==="split"?-3:Ee==="sawn"?-2:K?Math.max(0,Math.min(Pe-T,E-Pe)):-1)}function Mi(X,K,Ee,Me,Fe){let Pe=xs.length;for(let qe=0;qe<X.length;qe++){if(ga(X[qe],Ee,Fe),ga(K[qe],Ee,Fe),qe===0)continue;let Oe=Pe+2*(qe-1);Me?ys.push(Oe,Oe+2,Oe+1,Oe+1,Oe+2,Oe+3):ys.push(Oe,Oe+1,Oe+2,Oe+1,Oe+3,Oe+2)}}for(let X=1;X<le.length;X++){let K=le[X-1],Ee=le[X];Mi(we.map(Me=>je(Me,K,!1)),we.map(Me=>je(Me,Ee,!1)),!0,!1),Mi(we.map(Me=>je(Me,K,!0)),we.map(Me=>je(Me,Ee,!0)),!1,!0)}for(let X of[0,1])Mi(we.map(K=>je(K,X,!0)),we.map(K=>je(K,X,!1)),!1,X===1);for(let X of[C,w]){let K=le.map(Fe=>je(X,Fe,!0)),Ee=le.map(Fe=>je(X,Fe,!1));if(!ie||X!==C){Mi(K,Ee,!1,X===C,"sawn");continue}let Me=[0,le.indexOf(ce-Ie),le.indexOf(ce),le.indexOf(ce+Ie),le.length-1];for(let Fe=1;Fe<Me.length;Fe++){let Pe=Me[Fe-1],qe=Me[Fe]+1;Mi(K.slice(Pe,qe),Ee.slice(Pe,qe),!1,!0,Fe===2||Fe===3?"split":"sawn")}}let ln=new Ne().setIndex(ys);ln.setAttribute("position",new te(bt,3)),ln.setAttribute("uv",new te(st,2)),ln.setAttribute("color",new te(da,3)),ln.setAttribute("wheelPolish",new te(xs,1)),ln.setAttribute("plankEdgeMm",new te(pa,1)),ln.setAttribute("deckAge",new te(ma,4)),ln.computeVertexNormals();let va=new de(ln,r.ramp);e.add(va);for(let X of Le){if(X<C-18||X>w+18)continue;let K=Z.clamp(X,C+27,w-27),Ee=X===fr[0]||ge&&X===Ct||X-C<140||w-X<140;for(let Me of Ee?[.23,.76]:[n()>.5?.28:.7]){let Fe=K+(n()-.5)*13,Pe=ne?Math.min(T+U*Me,m-59):T+U*Me;if(ie&&Fe<C+ie.length+70){let Ue=T+U*ce+be(Fe)*He(Fe),Rt=ie.halfMouth+14;Math.abs(Pe-Ue)<Rt&&(Pe=Z.clamp(Ue+(Pe<Ue?-Rt:Rt),T+14,E-14))}let qe=n()*Math.PI;o.ray.origin.set(Fe,300,Pe);let Oe=o.intersectObject(va)[0];if(Oe?.face){let Ue=new de(i,r.bolt);Ue.quaternion.setFromUnitVectors(a,Oe.face.normal),Ue.rotateY(qe),Ue.position.copy(Oe.point).addScaledVector(Oe.face.normal,-.72),s.push(Oe.point),e.add(Ue)}}}}function g(S,w,T,E,I,R){let C=Array.from({length:T},()=>.8+.4*n());!R&&E>l&&(C[2]*=.74,C[5]*=1.24,C[6]*=.65,C[8]*=1.32);let U=C.reduce((L,V)=>L+V),P=S;for(let L=0;L<T;L++){let V=P+(w-S)*C[L]/U,F=2.4+n()*2.7,O=[E+(n()-.5)*18,I+(n()-.5)*16];R?O.splice(1,0,[2700,4270,3450,2700][L]):(L===7||L===14)&&O.splice(1,0,E<l?1980:4990);for(let B=1;B<O.length;B++){let z=E<l,N=R?0:z&&L===6&&B===O.length-1?1:z&&L===13&&B===1||!z&&L===3&&B===1?-1:0;v(O[B-1]+3,O[B]-3,P+F,V-F,N,!z&&!R&&B===1?yp[L]:void 0)}P=V}}g(h,p,4,c,u,!0),g(p,f,20,c,l-9,!1),g(p,d,10,l+9,u,!1),v(l+12,u-56,d+5,d+198,0,_p),v(l+12,u-134,d+207,m-3,0,bp),r.ramp.userData.nailSeats=s;let y=e.children.filter(S=>S instanceof de&&S.material===r.ramp);e.add(il(y,r.grit));function x(S,w,T,E,I,R,C=1){let U=new ct(E,2,T-w,C,1,1),{position:P,normal:L,uv:V}=U.attributes,F=E>T-w,O=new Float32Array(P.count);for(let B=0;B<P.count;B++){let z=S+P.getX(B),N=(w+T)/2+P.getZ(B),H=P.getY(B)>0?R(z,N):I(z,N),q=F?z:N,se=F?N:z,Y=Math.abs(F?L.getX(B):L.getZ(B))>.5,re=H-R(z,N),ne=Math.abs(L.getY(B))>.5?se:re;V.setXY(B,(Y?se:ne)/435+.32,(Y?re:q)/545+.27),O[B]=Y?1:0,P.setXYZ(B,z,H,N)}U.setAttribute("cutEnd",new Be(O,1)),U.computeVertexNormals(),e.add(new de(U,r.rampFrame))}let M=(S,w)=>it(w)+ta(S,w);for(let S of fr){let w=S<l?f-14:m-63;for(let[T,E]of[[h,p],[p,w]]){if(T===p&&S>l&&S<ps){let U=S===3550?Ct:S,P=[T,na,_i,d-48,ra,ia,E];for(let L=1;L<P.length;L++)x(U,P[L-1],P[L],104,(V,F)=>M(V,F)-153,(V,F)=>M(V,F)-50);continue}if(S===fr[0]){x(S,T,E,112,(U,P)=>it(P)-160,(U,P)=>it(P)-50);continue}let I=it(T),R=it(E),C=Re(e,r.lining,S,(I+R)/2-99,(T+E)/2,104,106,Math.hypot(E-T,R-I));C.rotation.x=Math.atan2(I-R,E-T)}}let _=Ct-55,b=6455,A=b-_;x((_+b)/2,Mp,d-44,A,(S,w)=>M(S,w)-130,(S,w)=>M(S,w)-50,24);for(let[S,w,T]of[[c,l,f],[l,u,m]])for(let E of T===f?[465,1490,2550,T-420]:[465,1420,_i,T-135])if(Re(e,r.lining,(S+w)/2,it(E)-198,E,w-S-46,94,134),S===l&&E>na)for(let I of[Ct,4270,4990])x(I,E-58,E+58,137,()=>it(E)-152,(R,C)=>M(R,C)-152);return e}function Tn(r,e,t,n,i,s,o,a,c,l={}){let u=s>o,h=Math.max(s,o),p=l.exposure??.84,f=l.rake??0,d=R=>{let C=Math.sin(c*76.31+R*113.7)*9754.53;return C-Math.floor(C)},m=Z.smoothstep,v=d(1)*6.28,g=Math.min(64,Math.max(9,Math.ceil(h/28))),y=new ct(s,o,a,u?g:8,u?8:g,2),x=y.attributes.position,M=y.attributes.normal,_=y.attributes.uv,b=new Float32Array(x.count*4),A=new Float32Array(x.count*4),S=u?[[-s/2+Math.min(.16*s,21+d(2)*23),o*(d(3)*.25-.08)],[s/2-Math.min(.19*s,24+d(4)*17),o*(d(5)*.2-.09)]]:[[s*(d(2)*.24-.12),-o/2+Math.min(.2*o,37+d(3)*44)],[s*(d(4)*.23-.1),o/2-Math.min(.18*o,57+d(5)*30)]],w=Array.from({length:5},(R,C)=>({at:(d(13+C)-.5)*h,span:20+74*d(27+C),cut:1.8+7.6*d(44+C)**2,side:d(68+C)<.43?1:-1})),T=[0,.023,.09,.28,.5,.73,.91,.977,1];function E(R,C,U){let P=u?C:R,L=u?R:C,V=(u?o:s)/2,F=V-Math.abs(P),O=h/2-Math.abs(L),B=Z.clamp(U/a+.5,0,1),z=0;for(let k of w){if(P*k.side<0)continue;let W=Math.abs((L-k.at)/k.span),G=.79+.21*Math.sin(L/6.3+v)*Math.sin(L/3.8);z+=k.cut*(1-m(W,0,1))*G}let N=p*(1-m(F,0,V*.31))*z,H=P-Math.sign(P)*N*B,q=p*(1-m(O,0,12))*(1+.9*Math.sin(P/5.7+v)),se=!u&&s>50&&d(70)>.24?1-m(C+o/2,4,70+88*d(3)):0,Y=s*(d(46)>.5?.23:-.22)+2.2*Math.sin((C+o/2)/42+v),re=se*(1-m(Math.abs(P-Y),.3,6.5))*B,ne=L-Math.sign(L)*q+re*9*(1-m(C+o/2,0,26)),ge=u?ne:H,Le=u?H:ne,me=2.6*(1-m(Math.min(O,F),0,3.1)),Ae=U+Le*f-B*(me+1.4*N)-6*re;return l.mitre&&(ge+=2*R/s*(Ae-a/2)*Math.tan(Math.PI/8)),{px:ge,py:Le,pz:Ae,rim:F,end:O,front:B,recession:N}}for(let R=0;R<x.count;R++){let C=x.getX(R),U=x.getY(R);u?U=(T[Math.round(8*(U/o+.5))]-.5)*o:C=(T[Math.round(8*(C/s+.5))]-.5)*s;let P=x.getZ(R),L=E(C,U,P),V=u?U:C,F=u?C:U,O=Math.abs(u?M.getX(R):M.getY(R))>.8;_.setXY(R,d(80)*4+(V+(O?0:a/2-P))/435,d(81)*4+(O?P:F)/545),b.set([L.end,L.rim,p,O?-1:L.front],4*R),A.set(l.nails===!1?[0,-999,0,-999]:[C-S[0][0],S[0][1]-U,C-S[1][0],S[1][1]-U],4*R),x.setXYZ(R,L.px,L.py,L.pz)}y.setAttribute("lookoutAge",new Be(b,4)),y.setAttribute("lookoutNails",new Be(A,4)),y.computeVertexNormals();let I=new de(y,e.lookout);if(I.position.set(t,n,i),r.add(I),l.nails!==!1)for(let[R,C]of S){let U=E(R,C,a/2),P=new de(new xn(4.4,5.2,2.6,10),e.bolt);P.rotation.x=Math.PI/2+Math.atan(f),P.position.set(t+U.px,n+U.py,i+U.pz+.3),r.add(P)}return I}function oa(r,e,t,n,i,s,o,a){let c=n-t,l=s-i,u=Math.hypot(c,l),h=a?1:-1,p=l>0?[0,.36,.689,1]:[0,.274,.625,1];for(let f=1;f<p.length;f++){let d=p[f-1],m=p[f],v=(d+m)/2,g=new Ze;g.matrixAutoUpdate=!1,g.matrix.set(h*c/u,0,0,t+v*c,h*l/u,1,0,i+v*l-46,0,0,h,o,0,0,0,1),r.add(g);let y=(l>0?208:484)+(a?0:161)+f*23;if(Tn(g,e,0,0,0,(m-d)*u-1.3,92,52,y,{exposure:1.12}),f<p.length-1){let x=h*((m-d)*u/2);Re(g,e.lining,x,0,-24,100,82,20)}}}var ms=Z.lerp,dr=Z.smoothstep,pr=r=>{let e=Math.sin(r*77.419+8.31)*36173.71;return e-Math.floor(e)},Sp=new pe(9985865),wp=new pe(7950402),Tp=new pe(9077622),sa=new pe(.037,.032,.03);function aa(r,e,t,n,i,s){let l=s*75,u=i+l+53,h=s*123;function p(d,m,v,g,y,x,M=!1){let _=++h,b=pr(_),S=yi(r,e.brick,d,m,v,g,y,x,M?1.2:2.1+3.1*b).geometry,w=S.attributes.position,T=new Float32Array(3*w.count),E=new Float32Array(4*w.count),I=M?Tp:Sp.clone().lerp(wp,.16+.5*b).multiplyScalar(.83+.35*pr(_+41)),R=[pr(_+22)>.5?1:-1,pr(_+34)>.28?1:-1,pr(_+9)>.5?1:-1];for(let C=0;C<w.count;C++){let U=w.getX(C),P=w.getY(C),L=w.getZ(C),V=M?0:dr(b,.56,.98)*(1-dr(Math.hypot(R[0]*g/2-U,R[1]*y/2-P,R[2]*x/2-L),0,24));U-=R[0]*V*4.3,P-=R[1]*V*3.5,L-=R[2]*V*2.8,w.setXYZ(C,U,P,L);let F=U+d-t,O=L+v-n,B=u-m-P,z=.5+.5*Math.sin(F*.009+O*.005+s),N=(1-dr(Math.abs(F),150,193))*(1-dr(Math.abs(O),178,234)),H=Math.max((1-dr(B,5,148+170*z))*(.43+.39*z),N*.93);T.set([ms(I.r,sa.r,H),ms(I.g,sa.g,H),ms(I.b,sa.b,H)],3*C),E.set([F,B,O,M?-1:b],4*C)}S.computeVertexNormals(),S.setAttribute("color",new Be(T,3)),S.setAttribute("brickSite",new Be(E,4))}let f=l-300;p(t,i+f/2,n,464,f,552,!0);for(let d=0;d<s;d++){let m=i+75*(d+.5),v=d>=s-3?ms(12,26,(d-s+3)/2):0,g=476+v*2,y=564+v*2;for(let x of[-1,1]){d>=s-4&&(p(t,m,n+x*(y/2-48),g-13,75,82,!0),p(t+x*(g/2-48),m,n,82,75,y-173,!0));let M=d%2?[g*.25,g*.5,g*.25]:[g*.5,g*.5],_=-g/2;for(let S of M)p(t+_+S/2,m,n+x*(y/2-41),S-7,68,82),_+=S;let b=d%2?2:3,A=(y-164)/b;for(let S=0;S<b;S++)p(t+x*(g/2-39),m,n+(S+.5-b/2)*A,78,68,A-7)}}for(let d of[-1,1]){for(let m of[-1,1])p(t+m*566/4,u-26.5,n+d*(564/2-20),566/2-3.8,53,125);p(t+d*(476/2-16),u-26.5,n,119,53,398)}}function bi(r,e,t,n,i){let s=Math.abs(Math.round(r/101)+Math.round(t/53))%4;return[[r,e,t*.67,n,1,s,i]]}var Xe=7e3,Ve=9500,Bt=3500,rt=7e3,an=215;function gs(r){return()=>(r=Math.imul(1664525,r)+1013904223>>>0,r/4294967296)}var la=class{positions=[];texcoords=[];tones=[];weathering=[];drainage=[];patina=[];sections=[];indices=[];footings=[];random=gs(1897);plane(e,t,n,i,s,o={}){let a=this.random,c=o.course??148,[l,u]=o.gable??[0,0],h=t[1]*n[2]-t[2]*n[1],p=t[2]*n[0]-t[0]*n[2],f=t[0]*n[1]-t[1]*n[0],d=3490+.39*e[0]-.73*e[2]+h*910,m=980+.27*e[2]+e[1]+f*731,v=p>.38?.49:h<-.4?.99:.84,g,y=(_,b,A,S,w,T,E,I,R,C=0)=>{this.positions.push(e[0]+_*t[0]+b*n[0]+A*h,e[1]+_*t[1]+b*n[1]+A*p,e[2]+_*t[2]+b*n[2]+A*f),this.texcoords.push(S,w),this.tones.push(T*(1+E),T,T*(1-E)),this.weathering.push(I,R,g?.[4]??0,e[1]+_*t[1]+b*n[1]+A*p+1e4);let U=g?.[6]??0;this.sections.push(C,g?.[5]===void 0?0:1+g[5],g?Math.round(255*U/g[2]):0);let P=o.backgroundPatina??1;if(P<1){let L=1-Z.smoothstep(b,140,720),V=g?(1-Z.smoothstep(Math.abs(_-g[0])/g[2],.5,1.4))*(1-Z.smoothstep(Math.abs(b-g[1])/g[3],.06,1)):0;P+=(1-P)*Math.max(.67*L,.58*V)}this.patina.push((_+d)/fs,(b+m)/fs,P*v*(C>0?.76:1)),g?this.drainage.push(_-g[0],g[1]-b,g[2],g[3]):this.drainage.push(0,0,1,1)},x=(_,b,A,S)=>this.indices.push(_,b,A,_,A,S),M=(_,b,A,S)=>{if(A<9||S<8)return;g=void 0;let w=1/0;for(let ve of o.runoff??[]){let[le,ae,Ce,we]=ve;if(b>ae+14||b+S<ae-we||_>le+Ce*1.8||_+A<le-Ce*1.8)continue;let Ge=Math.abs(_+A*.5-le)/Ce;Ge<w&&(w=Ge,g=ve)}let T=o.close?.(_,b)??!1,E=T?8:2,I=T?[0,.025,.16,.53,.86,1]:[0,.12,.6,1],R=E+1,C=a()*3,U=a()*3,P=p>.38,L=.53+.21*Math.sin(_/710+.51*Math.sin(b/920))+.11*Math.cos(b/740-_/1390),V=Z.clamp(L+.47*(a()-.5),0,1),F=(o.tone??1)*(.86+.1*(L-.5)+(o.pieceVariation??.3)*(a()-.5)),O=.11*(.64-V)+.045*(a()-.5),B=(a()-.5)*7,z=(P?7:5.5)+(P?10:16)*a()**1.65,N=(a()-.22)*8.1,H=(a()-.5)*6.3,q=(a()-.5)*6,se=(a()-.5)*(P?16:8),Y=(a()-.5)*8,re=a()<.12?1+Math.floor(a()*(E-1)):-1,ne=.78+.49*a(),ge=(a()-.5)*.17,Le=1.1+a()*2.7,me=2+a()*4.5,Ae=Array.from({length:R},(ve,le)=>{let ae=le/E;return se+(ae-.5)*Y+Math.sin(Math.PI*ae)*H+(le===re?me:0)+(a()-.5)*1.6}),k=gs(Math.imul(Math.round(_),1597)^Math.imul(Math.round(b),8171)^Math.round(e[2])),W=Math.abs(p)<.05&&n[1]>.99&&S>=20,G=_+A*.5,Q=this.positions.length/3,$=e[1]+b>2790,ue=T&&A>77&&S>66&&k()<($?.065:.42),oe=ue?2+Math.floor(k()*(E-3)):-1,_e=1.7+6.4*k()**1.4,ie=(15+54*k())/S,fe=(k()-.5)*9,ce=(k()-.47)*3.4;if(ue&&(I.push(ie*.55,ie),I.sort((ve,le)=>ve-le)),T&&!$&&k()<.23){let ve=k()<.5?0:E;Ae[ve]+=4+11*k()}let Ie=(ve,le,ae=0)=>{let Ce=ve/E,Ge=ae!==0&&ve===oe&&le<ie?1-le/ie:0,he=_+A*Ce+le*B+Ge*(fe*(1-Ge)+ae*_e*(.3+.7*Ge)*.5),be=b+S*le+Ae[ve]*(1-le),He=l-e[1]+(u-l)*Math.min(he,i-he)/(i*.5),Ke=o.shed?Z.lerp(o.shed[0],o.shed[1],he/i)-e[1]:1/0,je=Math.min(be,o.gable?He-12:1/0,Ke),bt=z+N*(2*Ce-1)**2+q*(Ce-.5),st=2.5+(1-le)*bt-(1-Z.smoothstep(le*S,0,3))*Le*.36+Ge*ae*ce;return{x:he,y:je,z:st,q:Ce}},ze=(ve,le,ae)=>{let Ce=this.positions.length/3,we=le-ve+1;for(let be of I)for(let He=ve;He<=le;He++){let{x:Ke,y:je,z:bt}=Ie(He,be,ae);y(Ke,je,bt,C+(Ke-_-be*B+ge*be*S)*ne/435,U+be*S/545,F,O,be*S,V)}for(let be=0;be<I.length-1;be++)for(let He=0;He<we-1;He++){let Ke=Ce+be*we+He;x(Ke,Ke+1,Ke+we+1,Ke+we)}let Ge=this.positions.length/3;for(let be=ve;be<=le;be++){let{x:He,y:Ke,z:je}=Ie(be,0,ae),bt=C+(He-_)*ne/435;y(He,Ke,je,bt,U,F*.94,O,0,V*.46,1),y(He,Ke+1.3,1,bt,U-je/545,F*.88,O,0,V*.46,1)}for(let be=0;be<we-1;be++)x(Ge+2*be,Ge+2*be+1,Ge+2*be+3,Ge+2*be+2);if(!ue)return;let he=this.positions.length/3;for(let be of I.filter(He=>He<=ie)){let{x:He,y:Ke,z:je}=Ie(oe,be,ae),bt=C+(He-_)*ne/435;y(He,Ke,je,bt,U+be*S/545,F*.8,O+.045,be*S,V*.28,2),y(He,Ke+(1-be/ie)*1.3,1,bt+(je-1)/435,U+be*S/545,F*.7,O+.045,be*S,V*.28,2);let st=this.positions.length/3-4;st<he||(ae<0?x(st,st+1,st+3,st+2):x(st,st+2,st+3,st+1))}};if(ue){ze(0,oe,-1),ze(oe,E,1);let ve=this.positions.length/3;for(let le of I.filter(ae=>ae<=ie)){let ae=Ie(oe,le,-1),Ce=Ie(oe,le,1);for(let Ge of[ae.x-1,Ce.x+1])y(Ge,ae.y+.5,.65,C+(Ge-_)/435,U+le*S/545+.32,F*.67,O,le*S,V*.18,3);let we=this.positions.length/3-4;we>=ve&&x(we,we+1,we+3,we+2)}}else ze(0,E,0);if(T)for(let ve of[0,E]){let le=Ie(ve,0),ae=Ie(ve,1),Ce=this.positions.length/3;for(let we of[le,ae])y(we.x,we.y,we.z,C+ve*A*ne/(E*435),U+(we.y-b)/545,F*.9,O,240,V*.6),y(we.x,we.y,0,C+ve*A*ne/(E*435)+.015,U+(we.y-b)/545,F*.84,O,240,V*.6);ve===0?x(Ce,Ce+2,Ce+3,Ce+1):x(Ce,Ce+1,Ce+3,Ce+2)}W&&e[1]+b<880&&this.footings.push({x:e[0]+G*t[0],z:e[2]+G*t[2],start:Q,end:this.positions.length/3})};for(let _=0,b=0;_<s;_+=c,b++){let A=Math.min(s,_+c+14),S=o.gable?Math.max(0,(_+e[1]-l)*i/(2*(u-l))):0,w=o.shed?Math.max(0,i*(_+e[1]-o.shed[0])/(o.shed[1]-o.shed[0])):S,T=i-S,E=(o.openings??[]).filter(([,R,,C])=>_<C&&A>R),I=w-(b%2?83:0)-a()*46;for(;I<T;){let R=I+122+a()*122,C=[[Math.max(w,I)+1.2,_,Math.min(T,R)-1.3,A]];for(let[U,P,L,V]of E)C=C.flatMap(([F,O,B,z])=>{if(B<=U||F>=L||O>=V||z<=P)return[[F,O,B,z]];let N=[];return F<U&&N.push([F,O,U,z]),B>L&&N.push([L,O,B,z]),O<P&&N.push([Math.max(F,U),O,Math.min(B,L),P]),z>V&&N.push([Math.max(F,U),V,Math.min(B,L),z]),N});for(let[U,P,L,V]of C)M(U,P,L-U,V-P);I=R}}}geometry(){for(let t of this.footings){let n=sn(t.x,t.z);for(let i=t.start;i<t.end;i++)this.weathering[4*i+3]=this.positions[3*i+1]-n}let e=new Ne;return e.setAttribute("position",new te(this.positions,3)),e.setAttribute("uv",new te(this.texcoords,2)),e.setAttribute("color",new te(this.tones,3)),e.setAttribute("shakeWeather",new te(this.weathering,4)),e.setAttribute("shakeDrain",new te(this.drainage,4)),e.setAttribute("shakePatina",new te(this.patina,3)),e.setAttribute("shakeSection",new Wi(this.sections,3)),e.setIndex(this.indices),e.computeVertexNormals(),e.computeBoundingSphere(),e}};function vs(r,e,t,n,i,s,o,a,c){let l=Math.hypot(n-t,a-o),u=(n-t)/l,h=(a-o)/l,p=new ct(n-t,c,i-s),f=p.getAttribute("position"),d=p.getAttribute("uv"),m=p.getAttribute("normal");for(let v=0;v<f.count;v++){let g=f.getX(v)/(n-t)+.5,y=f.getY(v)+Z.lerp(o,a,g)-c/2,x=f.getZ(v)+(i+s)/2,M=Z.lerp(t,n,g);d.setXY(v,(Math.abs(m.getY(v))>.6?x:y)/435,(M*u+y*h)/545),f.setXYZ(v,M,y,x)}p.computeVertexNormals(),r.add(new de(p,e))}function et(r,e,t,n,i,s,o,a,c=3,l=e.joinery){let u=yi(r,l,t,n,i,s,o,a,c),h=u.geometry.getAttribute("position"),p=u.geometry.getAttribute("normal"),f=u.geometry.getAttribute("uv"),d=s>o&&s>a?0:o>a?1:2,m=l===e.sillWood?new Float32Array(h.count):void 0;for(let v=0;v<h.count;v++){let g=Math.abs(d===0?p.getX(v):d===1?p.getY(v):p.getZ(v));if(m&&(m[v]=Z.smoothstep(g,.6,.96)),g>.7){let M=d===0?h.getZ(v):h.getX(v),_=d===1?h.getZ(v):h.getY(v);f.setXY(v,M/435+i/585,_/545+(t+n)/975);continue}let y=d===0?Math.abs(p.getY(v))>.6?h.getZ(v):h.getY(v):d===1?Math.abs(p.getZ(v))>.6?h.getX(v):h.getZ(v):Math.abs(p.getX(v))>.6?h.getY(v):h.getX(v),x=d===0?h.getX(v):d===1?h.getY(v):h.getZ(v);f.setXY(v,y/435+i/585,x/545+(t+n)/975)}return m&&u.geometry.setAttribute("cutEnd",new Be(m,1)),u}function sl(r,e,t,n){let i=t?-1:1,s=t?0:Xe,o=u=>s+i*u,a=an+4,c=-Ve-214;et(r,e,o(23),n-62,(a+c)/2,39,33,a-c,3,e.eaveWood);let l=[a,-2130,-5310,-7930,c];for(let u=1;u<l.length;u++){let h=l[u-1],p=l[u],f=(h+p)/2;et(r,e,o(221),n-44,f,52,86,h-p-2,2.7,e.eaveWood)}for(let u=0;u<2;u++){let h=63+u*93,p=u===0?[a,-1250,-4360,-7450,c]:[a,-2700,-6030,-8410,c];for(let f=1;f<p.length;f++){let d=p[f-1],m=p[f],v=et(r,e,o(h),n-53-h*.055,(d+m)/2,94,16,d-m-2.4,1.8,e.eaveWood);v.rotation.z=-i*.055}}for(let u of[a,c]){let h=n+36,p=Bt-53,f=p-h,d=[[[0,n-62],[239,n-73],[239,p-239],[f+.7,h-.7],[0,h-.7]],[[0,h+.7],[f-.7,h+.7],[0,p]]];for(let[m,v]of d.entries()){let g=new Qt(v.map(([_,b])=>new J(o(_),b))),y=new en(g,{depth:23.8,bevelEnabled:!0,bevelSize:.65,bevelThickness:.6,bevelSegments:1});y.translate(0,0,u-12);let x=y.getAttribute("position"),M=y.getAttribute("uv");for(let _=0;_<x.count;_++)M.setXY(_,x.getY(_)/435+m*.31,Math.abs(x.getX(_)-s)/545+u/794+m*.81);r.add(new de(y,e.eaveWood))}for(let[m,v]of[[32,h-51],[166,h-63],[32,h+28],[75,h+23]]){let g=new de(new xn(2.6,2.95,1.3,10),e.iron);g.rotation.x=Math.PI/2,g.position.set(o(m),v,u+(u===a?12.6:-12.8)),r.add(g)}}}function cn(r,e,t,n,i,s,o,a){let c=Re(r,e.loftWood,t,n,i,s,o,a),l=c.geometry,{uv:u,position:h,normal:p}=l.attributes,f=u.clone(),d=e.loftWood.userData,m=d.nextIsland??0;if(d.nextIsland=m+6,d.nextIsland>Et.grid**2)throw new Error("Interior daylight chart is full");let v=Et.size/Et.grid;for(let g=0;g<u.count;g++){let y=m+Math.floor(g/4),x=v-Et.gutter*2;f.setXY(g,(y%Et.grid*v+Et.gutter+u.getX(g)*x)/Et.size,(Math.floor(y/Et.grid)*v+Et.gutter+u.getY(g)*x)/Et.size);let M=h.getX(g),_=h.getY(g),b=h.getZ(g),A=s>=o&&s>=a?M:o>=a?_:b,S=Math.abs(p.getX(g))>.5?o>=a?b:_:Math.abs(p.getY(g))>.5?s>=a?b:M:s>=o?_:M;u.setXY(g,S/460+.137*m,A/760+.083*m)}return l.setAttribute("loftUV",f),c}function Ap(r,e,t,n){let s=new de(new en(t,{depth:Ve-405+-1810,bevelEnabled:!1}),e.substrate);s.position.z=-Ve+405,r.add(s);let o=t.clone();for(let[u,h,p,f]of n){let d=new zn;d.moveTo(u,h),d.lineTo(u,f),d.lineTo(p,f),d.lineTo(p,h),d.closePath(),o.holes.push(d)}let a=new de(new en(o,{depth:26,bevelEnabled:!1}),e.substrate);a.position.z=-101,r.add(a),cn(r,e,3500,3700,-1810/2,6060,86,1810);for(let u=0;u<14;u++){let h=1745+u*265,p=rt-Math.abs(h-Xe/2)-163;cn(r,e,h,(p+3710)/2,-1789,263,p-3710,38)}cn(r,e,3500,5070,-910,3460,156,144),cn(r,e,4320,4700,-948,155,1920,156);let c=1480,l=1230;cn(r,e,3650,4510,-825,148,Math.hypot(c,l),144).rotation.z=-Math.atan2(c,l),cn(r,e,3500,5940,-1380,1310,112,124),cn(r,e,3480,6165,-1400,94,550,115)}function An(r,e,t,n,i,s,o,a=2,c=2,l=0,u=!1,h=e.glass,p=0){!u&&h!==e.upperGlass&&(Re(r,e.room,t,n,i-235,s+40,o+40,16),et(r,e,t-s*.19,n+o*.37,i-206,s*.61,56,44,2,e.insideWood),et(r,e,t+s*(l%2?.24:-.3),n,i-203,38,o,52,2,e.insideWood),l%2===0&&et(r,e,t+s*.15,n-o*.32,i-194,s*.54,48,65,2,e.lining));for(let g of[-s/2,s/2])Re(r,e.insideWood,t+g,n,i-71,49,o+42,213);for(let g of[-o/2,o/2])Re(r,e.insideWood,t,n+g,i-71,s+43,49,213);let f=(s-32)/a,d=(o-32)/c;for(let g=0;g<c;g++)for(let y=0;y<a;y++){let x=new yn(f,d);if(h===e.westGlass||h===e.upperGlass){let _=p+g*a+y,b=h===e.westGlass?[y,g]:[_%Ht.cols,Math.floor(_/Ht.cols)];x.setAttribute("windowCell",new te([...b,...b,...b,...b],2))}let M=new de(x,h);M.position.set(t+(y+.5-a/2)*f,n+(g+.5-c/2)*d,i-41),M.rotation.set(.012*Math.sin(l+g*2.3+y),.016*Math.sin(l*2+y+g*.4),0),r.add(M)}let m=(g,y,x,M,_,b,A,S)=>{if(u)return Tn(r,e,g,y,x,M,_,b,101*l+A,{exposure:S?.81:.48,nails:S});let w=M>_?S?1.5:1.8:S?1.7:1.6;return et(r,e,g,y,x,M,_,b,w,e.sash)};for(let g of[-s/2,s/2])m(t+g,n,i+24,73,o+110,42,g<0?12:15,!0);for(let g of[-o/2,o/2])m(t,n+g,i+26,s+119,72,42,g<0?29:31,!0);let v=u?Tn(r,e,t,n-o/2-22,i+37,s+150,46,114,53+l*91,{exposure:1.22}):et(r,e,t,n-o/2-22,i+37,s+150,46,114,2.6,e.sillWood);if(v.rotation.x=.072,!u){let g=et(r,e,t,n+o/2+47,i+49,s+165,37,133);g.rotation.x=.085,Re(r,e.insideWood,t,n-o/2-52,i+36,s+57,30,68),c===3&&et(r,e,t,n-o/2-41,i+86,s+138,12,14,1.6,e.sillWood)}for(let g=1;g<a;g++)m(t+s*(g/a-.5),n,i-28,24,o-46,26,67+g,!1);for(let g=1;g<c;g++)m(t,n+o*(g/c-.5),i-27,s-42,28,27,79+g,!1)}function ua(r,e,t,n,i,s){let o=[[0,-2],[s*.82,-2],[s,-.7],[s*.97,.7],[s*.72,2.1],[s*.28,2.9],[0,3]],a=new de(new tn(o.map(([c,l])=>new J(c,l)),10),e);a.rotation.x=Math.PI/2,a.position.set(t,n,i),r.add(a)}function Ep(r,e,t,n,i){let s=new Ne,o=[],a=[],c=[[0,30],[35,30],[42,29],[48,29],[63,26],[70,25],[81,23],[155,20],[255,16],[364,13],[399,13],[426,8],[449,1]],l=n===2160?1:1.55;for(let d=0;d<c.length;d++){let[m,v]=c[d],g=-26*Z.smoothstep(m,40,70),y=m*i*l;if(o.push(y,-v,g+5.4,y,0,g+7.6,y,v,g+5.3,y,v,g,y,-v,g),d!==0)for(let x=0;x<5;x++){let M=(d-1)*5+x,_=(d-1)*5+(x+1)%5;a.push(M,M+5,_+5,M,_+5,_)}}let u=o.length/3-5;for(let d=1;d<4;d++)a.push(0,d,d+1,u,u+d+1,u+d);if(i<0)for(let d=0;d<a.length;d+=3)[a[d+1],a[d+2]]=[a[d+2],a[d+1]];s.setAttribute("position",new te(o,3)),s.setAttribute("uv",new te(new Float32Array(o.length/3*2),2)),s.setIndex(a),s.computeVertexNormals();let h=new de(s,e.iron);h.position.set(t,n,89),r.add(h),yi(r,e.iron,t-29*i,n,95,44,100,12,1.2);let p=t+i,f=(d,m)=>{let v=new tn(m.map(([y,x])=>new J(y,x)),24);if(d===e.pivot){let y=v.getAttribute("position"),x=[];for(let M=0;M<y.count;M++)x.push(Math.hypot(y.getX(M),y.getZ(M)),y.getY(M));v.setAttribute("pinSection",new te(x,2))}let g=new de(v,d);g.position.set(p,n,109),r.add(g)};f(e.pivot,[[0,-49],[7,-49],[7.8,-47],[7.8,44],[13.8,44.7],[14.5,47.4],[13,50],[7,51.5],[0,51.5]]);for(let[d,m,v]of[[-44,-16,-1],[-14,14,1],[16,44,-1]])f(e.iron,[[7.85,d],[11.3,d],[12.3,d+1.4],[12.3,m-1.2],[11.5,m],[7.85,m]]),yi(r,e.iron,p+v*i*9,n+(d+m)/2,100,17,m-d-2,12,1.2);for(let[d,m,v]of[[26,0,9],[104,0,8],[213,0,7],[365,0,6],[-29,-35,7],[-29,35,7]]){let g=d<0?101:89-26*Z.smoothstep(d,40,70)+7.6;ua(r,e.bolt,t+d*i*(d>0?l:1),n+m,g+.1,v)}}function Cp(r,e,t){Re(r,e.substrate,7e3/2,3048/2,7,5900,2962,74);let a=gs(537),c=170,l=(5720-c)/2,u=l/2;r.add(No(640,640+l,!0,e.sill),No(6360-l,6360,!1,e.sill));function h(f,d){let v=Math.max(...[[1490,300,1],[2860,210,.59],[3740,194,.71],[5450,298,.78],[6200,142,.51]].map(([g,y,x])=>x*Math.exp(-(((f-g)/y)**2))));return[9+25*d+182*v*(.46+.85*d),12+Math.pow(d,2)*142+v*(92+138*d)]}for(let f=0;f<4;f++){let g=function(y,x,M,_,b,A){let S=A&&x<250,w=new ct(M,_,b,S?96:1,A?4:32,1),T=w.getAttribute("position"),E=w.getAttribute("uv"),I=w.getAttribute("normal"),R=a()*3,C=a()*3,U=[],P=[],L=[],V=h(y,R%1),F=gs(Math.round(y)*73),O=Array.from({length:S?9:0},()=>({at:(F()-.5)*M,r:8+22*F(),depth:2+6*F()}));for(let z=0;z<T.count;z++){if(A){let q=Math.round(4*(T.getY(z)/_+.5)),se=T.getZ(z)>0;if(T.setY(z,([0,.12,.5,.87,1][q]-.5)*_),se&&T.setZ(z,T.getZ(z)-(q===4?19:q===0?10:0)),S&&q<=1&&se){let Y=T.getX(z),re=Math.max(...O.map(ne=>ne.depth*Math.max(0,1-Math.abs(Y-ne.at)/ne.r)));T.setY(z,T.getY(z)+re*(q===0?1:.12)),T.setZ(z,T.getZ(z)-re*(q===0?.76:.14))}}let N=A?T.getY(z):T.getX(z),H=A?T.getX(z):T.getY(z);A&&Math.abs(I.getY(z))>.5&&(N+=I.getY(z)*(b/2-T.getZ(z))),A&&Math.abs(I.getX(z))>.5&&(H+=I.getX(z)*(b/2-T.getZ(z))),!A&&Math.abs(I.getX(z))>.5&&(N+=I.getX(z)*(b/2-T.getZ(z))),E.setXY(z,R+N/435,C+H/545),U.push(A?T.getY(z)*2/_:T.getX(z)*2/M,R%1,A?1:2),P.push(...V),L.push(Qo(R%1,y+T.getX(z),x+T.getY(z),A?"rail":"stile"))}w.setAttribute("paintStock",new te(U,3)),w.setAttribute("paintWear",new te(P,2)),w.setAttribute("oxideDose",new te(L,1)),w.computeVertexNormals();let B=new de(w,e.door);B.position.set(y,x,69),r.add(B)};var p=g;let d=640+f*u+(f>=2?c:0),m=10,v=u/m;for(let y=0;y<m;y++){let x=88+a()*8,M=v-2.4,_=2960-x,b=new ct(M,_,31,1,64,1),A=b.getAttribute("position"),S=b.getAttribute("uv"),w=a()*5,T=a()*1.4,E=[],I=d+(y+.5)*v,R=h(I,w%1),C=[],U=[];for(let L=0;L<A.count;L++)S.setXY(L,w+A.getX(L)/435,T+A.getY(L)/545),E.push(A.getX(L)*2/M,w%1,0),C.push(...R),U.push(Qo(w%1,I,(2960+x)/2+A.getY(L),"board"));b.setAttribute("paintStock",new te(E,3)),b.setAttribute("paintWear",new te(C,2)),b.setAttribute("oxideDose",new te(U,1));let P=new de(b,e.door);P.position.set(I,(2960+x)/2,43+a()*5),r.add(P)}for(let y of[d+34,d+u-34])g(y,1527,65,2866,36,!1);for(let[y,x]of jo)g(d+u/2,y,u-129,x,68,!0)}Re(r,e.insideWood,3500,1523,53,c+31,2935,147),Re(r,e.trim,3500,1523,85,c-12,2937,112),Re(r,e.fascia,3500,2948,95,c+54,75,166);for(let f of[578,6422])et(r,e,f,1515,34,115,2935,126,4,e.sillWood);et(r,e,3500,3010,38,6e3,114,137,4);for(let[f,d]of[[421,3470],[3530,6579]]){let m=(f+d)/2;et(r,e,m,3048,160,d-f-44,40,337);let v=et(r,e,m,3106,153,d-f,49,412);v.rotation.x=.14,et(r,e,m,3056,348,d-f,39,37),et(r,e,m,3040,332,d-f-23,22,32),t.plane([f-9,3102,370],[1,0,0],[0,.139,-.99],d-f+18,395,{course:120,tone:.57});for(let g of[f+98,m,d-98]){let y=new Qt;y.moveTo(0,0),y.lineTo(0,170),y.lineTo(237,170),y.lineTo(237,142),y.quadraticCurveTo(208,140,190,118),y.bezierCurveTo(114,115,105,87,88,58),y.quadraticCurveTo(62,24,32,22),y.lineTo(24,0),y.closePath();let x=new de(new en(y,{depth:58,curveSegments:5,bevelEnabled:!0,bevelSegments:1,bevelSize:2,bevelThickness:1.7}),e.lining);x.rotation.y=-Math.PI/2,x.position.set(g+29,2895,65),r.add(x)}}for(let{at:f,sign:d,lower:m}of ea)for(let v of ds)(m||v!==ds[0])&&Ep(r,e,f,v,d);for(let f of[640+u-54,3500+c/2+u-54]){Re(r,e.iron,f,1217,94,39,132,12);let d=new de(new ji(34,6,7,24),e.iron);d.position.set(f,1204,108),r.add(d);for(let m of[-47,47])ua(r,e.bolt,f,1217+m,105,6);Re(r,e.iron,f+54,1390,108,238,24,10);for(let m of[-7,65,129])Re(r,e.bolt,f+m,1390,113,22,51,14)}}function Rp(r,e,t){let l=-44*Math.PI/180,u=Math.cos(l),h=Math.sin(l),f=[[-1135,760],[1135,760],[1350,545],[1350,-545],[1135,-760],[-1135,-760],[-1350,-545],[-1350,545]].map(([w,T])=>[w*u+T*h,-w*h+T*u]);for(let w=0;w<f.length;w++){let[T,E]=f[w],[I,R]=f[(w+1)%f.length],C=I-T,U=R-E,P=Math.hypot(C,U),L=[C/P,0,U/P],V=w===0||w===4?[{y:5690,h:725,w:535},{y:1570,h:700,w:525}]:[],F=V.map(({y:N,w:H,h:q})=>[(P-H)/2,N-q/2-65,(P+H)/2,N+q/2-65]),O=V.flatMap(({y:N,w:H,h:q})=>bi(P/2,N-q/2-65-24,H+84,N>4e3?1480:810,H/2+18));if(w===0&&O.push([P*.13,6805,148,1090,.45]),w===2)for(let N of[.19,.76]){let H=-2100+T+C*N,q=2e3+1390*(H+1605)/1640-65;O.push([P*N,q+300,118,390,.57])}t.plane([-2100+T,65,-6500+E],L,[0,1,0],P,6805,{course:124,tone:.93,pieceVariation:.22,openings:F,runoff:O,backgroundPatina:.36});let B=new Ze;B.position.set(-2100+(T+I)/2,0,-6500+(E+R)/2),B.rotation.y=Math.atan2(-L[2],L[0]),r.add(B);let z=30;for(let N of[...V].reverse()){let H=N.y-N.h/2,q=N.y+N.h/2;Re(B,e.substrate,0,(H+z)/2,-38,P+34,H-z,69);let se=(P-N.w)/2;for(let Y of[-1,1])Re(B,e.substrate,Y*(N.w+se)/2,N.y,-38,se+15,N.h,69);z=q}Re(B,e.substrate,0,(6870+z)/2,-38,P+34,6870-z,69);for(let{y:N,h:H,w:q}of V){An(B,e,0,N,0,q,H,2,2,w);for(let se of[-1,1])ua(B,e.iron,se*(q/2+18),N-H/2-24,94,4.8)}for(let[N,H,q]of[[2520,66,44],[2590,43,30],[6480,62,59],[6740,133,105]])Re(B,e.trim,0,N,18,P+22,q,H);if(P>1e3)for(let N of[-P*.36,P*.36])Ko(B,e.fascia,[N,6470,24],[N,6900,257],66,60),Re(B,e.insideWood,N,6890,142,78,80,274)}let d=new Ze;d.position.set(-2100,0,-6500),r.add(d);let m=(w,T,E,I,R)=>{let C=new de(new xn(E,I,T,8,1,!1,Math.PI/8),R);C.position.y=w,d.add(C)};d.rotation.y=l;let v=(w,T,E,I,R,C)=>{m(w,T,E-16,I-16,e.lining);let U=Math.cos(Math.PI/8),P=(E+I)/2;for(let L=0;L<8;L++){let V=L*Math.PI/4,F=new Ze,O=P*U;F.position.set(O*Math.sin(V),0,O*Math.cos(V)),F.rotation.y=V,d.add(F),Tn(F,e,0,w,-14,2*P*Math.sin(Math.PI/8)-4.5,T,28,R+L*19,{mitre:!0,rake:(E-I)*U/T,exposure:C})}};v(6830,225,1560,1360,883,.99),v(6954,60,1585,1570,709,1.14),m(7150,364,1490,1535,e.substrate),v(7332,60,1530,1510,285,1.2),m(7379,36,1500,1490,e.lining),v(8505,100,1505,1505,491,.73),v(8606,117,1680,1504,360,.68),v(8678,58,1720,1680,741,1.17);let g=1460,y=g*Math.cos(Math.PI/8);for(let w=-5;w<=5;w++){let T=w*225,E=Math.min(y-35,y*Math.SQRT2-Math.abs(T)-116);cn(d,e,0,8447,T,2*E,26,222)}for(let w of[-490,490])cn(d,e,0,8385,w,2*y-88,96,106);let x=8710,M=9935,_=1720*Math.cos(Math.PI/8),b=M-x,A=Math.hypot(b,_);for(let w=0;w<8;w++){let T=w*Math.PI/4,E=new Ze;E.position.set(y*Math.sin(T),0,y*Math.cos(T)),E.rotation.y=T,d.add(E);let I=2*g*Math.sin(Math.PI/8);An(E,e,0,7932,0,I-75,1005,2,2,w,!0,e.upperGlass,4*w),Tn(E,e,-I/2+12,7930,12,91,1110,123,982+w*13,{exposure:1.08}),Tn(E,e,0,7405,9,I,55,58,916+w*13,{exposure:.86,nails:!1});let R=T+l,C=Math.sin(R),U=Math.cos(R),P=[U,0,-C],L=2*1540*Math.sin(Math.PI/8),V=1540*Math.cos(Math.PI/8);t.plane([-2100+C*V-P[0]*L/2,6980,-6500+U*V-P[2]*L/2],P,[0,1,0],L,331,{course:89,tone:1.03,runoff:[[L*.088,341,104,295,.68],[L*.87,337,75,192,.47]]});let F=2*1720*Math.sin(Math.PI/8),O=[-_*C/A,b/A,-_*U/A];t.plane([-2100+C*_-P[0]*F/2,x+3,-6500+U*_-P[2]*F/2],P,O,F,A,{gable:[x+3,x+3+A],course:111,tone:.65,runoff:[[F*(.48+.025*Math.sin(w*4)),A-98,59+12*(w%3),520+w%3*185,.79]]})}m((x+M)/2,M-x,22,1720,e.roofEdge);for(let w=0;w<8;w++){let T=(w+.5)*Math.PI/4;Ko(d,e.fascia,[1720*Math.sin(T),x+3,1720*Math.cos(T)],[0,M+12,0],26,24)}m(9897,86,48,139,e.iron),m(9853,11,140,150,e.iron),m(9949,51,53,86,e.iron),m(10011,89,19,34,e.iron),m(10150,200,1,16,e.bolt);let S=new de(new fi(43,12,8),e.iron);S.position.y=10040,d.add(S)}function ca(r,e,t,n,i,s,o,a,c,l){let u=Math.hypot(i-n,c-a),h=(i-n)/u,p=(c-a)/u,f=h>0?1:-1;vs(r,e.lining,Math.min(n,i),Math.max(n,i),s,o,h>0?a:c,h>0?c:a,80),t.plane([n,a,f>0?o:s],[0,0,f],[h,p,0],s-o,u,{course:171,tone:l});for(let d of[s,o])vs(r,e.fascia,Math.min(n,i),Math.max(n,i),d+24,d-24,h>0?a:c,h>0?c:a,89)}function Ip(r,e,t){let n=(p,f,d,m,v,g,y=.5)=>{let x=f-p,M=(p+f)/2;Re(r,e.substrate,M,(v+65)/2,(d+m)/2,x-230,v-65,d-m-290);let _=new Qt;_.moveTo(p,v-32),_.lineTo(f,v-32),_.lineTo(M,g-12),_.closePath();let b=new de(new en(_,{depth:d-m-20,bevelEnabled:!1}),e.substrate);b.position.z=m+10,r.add(b);let A=x*y,S=[[A-370,910,A+370,1670]];t.plane([p,65,d],[1,0,0],[0,1,0],x,g-65,{gable:[v,g],openings:S,tone:.93}),An(r,e,p+A,1355,d,740,745,2,2),t.plane([p,65,m],[0,0,1],[0,1,0],d-m,v-65,{tone:.93}),t.plane([f,65,d],[0,0,-1],[0,1,0],d-m,v-65,{tone:.94}),t.plane([f,65,m],[-1,0,0],[0,1,0],x,g-65,{gable:[v,g]});let w=150,T=v-w*(g-v)/(x/2);ca(r,e,t,p-w,M,d+185,m-135,T,g,.48),ca(r,e,t,f+w,M,d+185,m-135,T,g,.48);for(let E of[p,f])Re(r,e.trim,E,v/2,d,53,v,68)};n(-4520,-1420,-8500,-12600,2030,3470),n(6330,9140,-2050,-7360,3010,5110,.78);let i=-1460,s=-3430,o=-9550,a=2120,c=3370;Re(r,e.substrate,i/2,1040,(s+o)/2,-i-160,2035,s-o-200);let l=-4560,u=l-o;t.plane([i,65,o],[0,0,1],[0,1,0],s-o,a-65,{tone:.84,openings:[[u-313,820,u+313,1732]],runoff:bi(u,790,718,710)}),t.plane([i,65,s],[1,0,0],[0,1,0],-i,c-65,{shed:[a,c],tone:.96,openings:[[385,824,1005,1730]],runoff:bi(695,790,706,715)}),An(r,e,i+695,1340,s,620,921,2,2,1);let h=new Ze;h.rotation.y=-Math.PI/2,h.position.set(i-34,0,l),r.add(h),An(h,e,0,1340,0,625,914,2,2,1),ca(r,e,t,i-145,35,s+150,o-125,a-120,c+20,.49)}function ol(r){let e=new Ze,t=new la;Re(e,r.stone,3500,33,-Ve/2,Xe-70,70,Ve-60),Re(e,r.lining,3500,64,-Ve/2,Xe-15,40,Ve-12),Re(e,r.substrate,3500,(Bt+75)/2,-Ve/2,Xe-380,Bt-75,Ve-380);let n=new Qt;n.moveTo(0,Bt),n.lineTo(Xe,Bt),n.lineTo(Xe/2,rt),n.closePath();let i=[[530,0,6470,2930],[2800,3810,4200,4940],[3308,5618,3692,6272]];Ap(e,r,n,i.slice(1));let s=122,o=[...bi(3500,3761,1615,690),...bi(3500,5598,460,730)];t.plane([0,65,0],[1,0,0],[0,1,0],Xe,rt-65,{course:s,gable:[Bt,rt],openings:i,runoff:o,close:(x,M)=>x<1550&&M<3400}),t.plane([Xe,65,-Ve],[-1,0,0],[0,1,0],Xe,rt-65,{course:s,gable:[Bt,rt]});let a=[],c=[],l=0;for(let x of[-1680,-4190,-6650]){let M=Ve+x;a.push([M-485,1230,M+485,2445]),c.push(...bi(M,1201,1065,l===0?1060:730));let _=new Ze;_.position.set(0,0,x),_.rotation.y=-Math.PI/2,e.add(_),An(_,r,0,1880,0,980,1170,At.cols,At.rows,l,!1,l===0?r.westGlass:r.glass),l++}t.plane([0,65,-Ve],[0,0,1],[0,1,0],Ve,Bt-65,{course:s,openings:a,runoff:c,close:x=>x>Ve-2800}),t.plane([Xe,65,0],[0,0,-1],[0,1,0],Ve,Bt-65,{course:s});for(let x of[38,Xe-38])et(e,r,x,1780,14,69,3420,55,3,r.eaveWood);for(let x of[12,Xe-12])et(e,r,x,1780,-32,52,3420,76,3,r.eaveWood);Cp(e,r,t);let u=new Ze;e.add(u);for(let[x,M]of[3137,3863].entries())An(e,r,M,4440,1,640,1095,2,3,x,!1,r.upperGlass,32+6*x);Re(e,r.trim,3500,4440,25,79,1255,79),Re(e,r.trim,3500,5053,54,1590,55,118),Re(e,r.fascia,3500,3853,53,1615,55,131),An(e,r,3500,6010,2,376,642,1,2,1,!1,r.upperGlass,44);let h=(rt-Bt)/(Xe*.5),p=-221,f=Xe+221,d=Bt-221*h,m=Math.hypot(Xe/2-p,rt-d),v=(Xe/2-p)/m,g=(rt-d)/m;vs(e,r.lining,p,Xe/2,an,-Ve-210,d,rt,87),vs(e,r.lining,Xe/2,f,an,-Ve-210,rt,d,87);let y=[];for(let[x,M]of[[3450,-3830],[2640,-6760]]){let _=(x-238-p)/v;y.push([M+Ve+210-260,_,180,2130,.66],[M+Ve+210+250,_,96,1160,.46])}t.plane([p,d,-Ve-210],[0,0,1],[v,g,0],Ve+210+an,m,{course:171,tone:.66,runoff:y}),t.plane([f,d,an],[0,0,-1],[-v,g,0],Ve+210+an,m,{course:171,tone:.66});for(let x of[an,-Ve-210])oa(e,r,p-17,Xe/2,d+8,rt+12,x,x===an),oa(e,r,Xe/2,f+17,rt+12,d+8,x,x===an);return sl(e,r,!0,d),sl(e,r,!1,d),Re(e,r.roofEdge,Xe/2,rt+18,-Ve/2,83,49,Ve+465),Rp(e,r,t),Ip(e,r,t),aa(e,r,3450,-3830,rt-325,19),aa(e,r,2640,-6760,rt-1100,23),()=>{u.add(rl(r));let x=jc(e,{keepIndices:!0}),M=new de(t.geometry(),r.shake);return M.name="coast.cedar-shakes",M.castShadow=!0,M.receiveShadow=!0,x.add(M),x.traverse(_=>{_ instanceof de&&el(_.geometry)}),x.name="coast.station",x}}function ha(r,e){let t=new Map(Object.keys(e).map(o=>[e[o],o])),n=new Set;function i({array:o,itemSize:a,normalized:c}){return n.add(o.buffer),{array:o,itemSize:a,normalized:c}}return{pieces:r.children.map(o=>{let a=o,c=t.get(a.material);if(!c||!a.isMesh)throw new Error("Unexpected coastal mesh");let l=a.geometry,u=l.boundingSphere;return{stock:c,name:a.name,shadow:a.castShadow,receive:a.receiveShadow,channels:Object.fromEntries(Object.entries(l.attributes).map(([h,p])=>[h,i(p)])),index:l.index?i(l.index):void 0,sphere:u?[u.center.x,u.center.y,u.center.z,u.radius]:void 0}}),transfer:[...n]}}function al(r,e){let{pieces:t,transfer:n}=ha(r,e),i=e.ramp.userData.nailSeats.map(o=>o.toArray());return{station:{pieces:t,seats:i,nextIsland:e.loftWood.userData.nextIsland},transfer:n}}function mr(r,e=!1){return new Promise((t,n)=>{r.onmessage=({data:i})=>{e||r.close(),i?t(i):n()},r.onmessageerror=()=>{r.close(),n()}})}async function Pp(r){if("survey"in r)return r.survey;if("url"in r)return Jc(r.url);let e="packed"in r?r.packed:await mr(r.download);return Jo(new Response(e))}function Up(){let r=new Map,e=[],t=ko();function n(i,s){for(let[o,a]of t.entries()){let c=Hc(a)?"outside":a.count>=Dc?"near":"middle";if(i!=="all"&&i!==c)continue;let l=Yc(a,s?.get(o));r.set(o,l);for(let u of Object.values(l))e.push(u.buffer)}}return{add:n,tiles:r,transfer:e}}function fa({tiles:r,transfer:e},t,n,i,s,o,a=!1){e.push(i.buffer);let c="survey"in t?void 0:n,l=c?.values().next().value?.channels[0];l&&e.push(l.buffer);let u={ripples:i,tiles:r,survey:c};if(!s){self.postMessage(u,{transfer:e});return}let{bytes:h,soil:p}=s;o&&e.push(o.buffer),self.postMessage({...u,bytes:h,soil:p,toe:o,cached:a},{transfer:[...e,h.buffer,p.buffer]})}async function Dp(r){if("grass"in r){let c=$o(),l=await mr(r.grass),u=on(l,()=>$c(c)),{pieces:h,transfer:p}=ha(u,c);self.postMessage({grass:h},{transfer:p});return}if("station"in r){let c=tl(),l=ol(c),u=await mr(r.station),h=al(on(u,l),c);self.postMessage({station:h.station},{transfer:h.transfer});return}let e="source"in r?Pp(r.source).catch(()=>{}):void 0,t=Up();if("ground"in r){t.add("outside");let l=(r.cache?await mr(r.ground,!0):null)?.ripples??Zo(),[u,h]=await Promise.all([mr(r.ground),e]);on(u,()=>t.add("near",h)),fa(t,r.source,h,l);return}function n(c){for(let l of[i,s,o])l?.postMessage(c),l?.close();self.postMessage({ground:c})}let i=r.stationGround,s="meshGround"in r?r.meshGround:null,o="grassGround"in r?r.grassGround:null;if(r.cache){let c=await Promise.race([sc(r.cache),new Promise(l=>setTimeout(l,400))]);if(s?.postMessage({ripples:c?.ripples},c?[c.ripples.buffer]:[]),c){let{heights:l,burial:u,size:h,bytes:p,soil:f}=c.yard,d={heights:l,burial:u,size:h};if(n(d),"source"in r){let g=await e;on(d,()=>t.add("all",g)),fa(t,r.source,g,c.ripples,c.yard,c.toe,!0);return}on(d,()=>t.add("middle"));let{tiles:m,transfer:v}=t;self.postMessage({tiles:m,bytes:p,soil:f,toe:c.toe,cached:!0},{transfer:[...v,p.buffer,f.buffer,c.toe.buffer]});return}}let a=qo(n);if("meshGround"in r){let{tiles:c,transfer:l}=t,{bytes:u,soil:h}=a;on(a,()=>t.add("middle"));let p=Yo(a);self.postMessage({tiles:c,bytes:u,soil:h,toe:p},{transfer:[...l,u.buffer,h.buffer,p.buffer]})}else{let c=Zo(),l=await e;on(a,()=>t.add("all",l)),fa(t,r.source,l,c,a,r.cache?Yo(a):void 0)}}self.onmessage=r=>{self.onmessage=null,Dp(r.data).catch(()=>self.postMessage({failed:!0}))};})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2025 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)

three/examples/jsm/libs/fflate.module.js:
  (*!
  fflate - fast JavaScript compression/decompression
  <https://101arrowz.github.io/fflate>
  Licensed under MIT. https://github.com/101arrowz/fflate/blob/master/LICENSE
  version 0.8.2
  *)
*/
