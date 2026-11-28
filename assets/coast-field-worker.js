"use strict";(()=>{var Ai=0,Js=1,Wr=2;var Is=1;var Ps=100;var Us=204,Ds=205;var Ks=0,js=1,Qs=2,Ei=3,eo=4,to=5,no=6,io=7,va=0;var ro=300;var cn=1e3,_i=1001,ei=1002;var oi=1006;var Wi=1008;var xa=1009;var ya=1015;var so=1023;var Ci=2300,Tr=2301,Sr=2302,Ls=2400,Fs=2401,Ns=2402;var _a=0;var Dn="",lt="srgb",Bs="srgb-linear",Os="linear",wr="srgb";var wn=7680;var ks=519;var zs=35044;var bi=2e3,Vs=2001;var An=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let i=n[e];if(i!==void 0){let r=i.indexOf(t);r!==-1&&i.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let i=n.slice(0);for(let r=0,o=i.length;r<o;r++)i[r].call(this,e);e.target=null}}},tt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],$o=1234567,ba=Math.PI/180,oo=180/Math.PI;function Ln(){let s=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(tt[s&255]+tt[s>>8&255]+tt[s>>16&255]+tt[s>>24&255]+"-"+tt[e&255]+tt[e>>8&255]+"-"+tt[e>>16&15|64]+tt[e>>24&255]+"-"+tt[t&63|128]+tt[t>>8&255]+"-"+tt[t>>16&255]+tt[t>>24&255]+tt[n&255]+tt[n>>8&255]+tt[n>>16&255]+tt[n>>24&255]).toLowerCase()}function de(s,e,t){return Math.max(e,Math.min(t,s))}function ao(s,e){return(s%e+e)%e}function Fc(s,e,t,n,i){return n+(s-e)*(i-n)/(t-e)}function Nc(s,e,t){return s!==e?(t-s)/(e-s):0}function Si(s,e,t){return(1-t)*s+t*e}function Bc(s,e,t,n){return Si(s,e,1-Math.exp(-t*n))}function Oc(s,e=1){return e-Math.abs(ao(s,e*2)-e)}function kc(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*(3-2*s))}function zc(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*s*(s*(s*6-15)+10))}function Vc(s,e){return s+Math.floor(Math.random()*(e-s+1))}function Gc(s,e){return s+Math.random()*(e-s)}function Hc(s){return s*(.5-Math.random())}function Wc(s){s!==void 0&&($o=s);let e=$o+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Xc(s){return s*ba}function qc(s){return s*oo}function Yc(s){return(s&s-1)===0&&s!==0}function Zc(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function $c(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function Jc(s,e,t,n,i){let r=Math.cos,o=Math.sin,a=r(t/2),c=o(t/2),l=r((e+n)/2),u=o((e+n)/2),h=r((e-n)/2),p=o((e-n)/2),f=r((n-e)/2),d=o((n-e)/2);switch(i){case"XYX":s.set(a*u,c*h,c*p,a*l);break;case"YZY":s.set(c*p,a*u,c*h,a*l);break;case"ZXZ":s.set(c*h,c*p,a*u,a*l);break;case"XZX":s.set(a*u,c*d,c*f,a*l);break;case"YXY":s.set(c*f,a*u,c*d,a*l);break;case"ZYZ":s.set(c*d,c*f,a*u,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function jn(s,e){switch(e.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function st(s,e){switch(e.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}var X={DEG2RAD:ba,RAD2DEG:oo,generateUUID:Ln,clamp:de,euclideanModulo:ao,mapLinear:Fc,inverseLerp:Nc,lerp:Si,damp:Bc,pingpong:Oc,smoothstep:kc,smootherstep:zc,randInt:Vc,randFloat:Gc,randFloatSpread:Hc,seededRandom:Wc,degToRad:Xc,radToDeg:qc,isPowerOfTwo:Yc,ceilPowerOfTwo:Zc,floorPowerOfTwo:$c,setQuaternionFromProperEuler:Jc,normalize:st,denormalize:jn},Y=class s{constructor(e=0,t=0){s.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=de(this.x,e.x,t.x),this.y=de(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=de(this.x,e,t),this.y=de(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(de(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(de(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),i=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*i+e.x,this.y=r*i+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},qt=class{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,r,o,a){let c=n[i+0],l=n[i+1],u=n[i+2],h=n[i+3],p=r[o+0],f=r[o+1],d=r[o+2],m=r[o+3];if(a===0){e[t+0]=c,e[t+1]=l,e[t+2]=u,e[t+3]=h;return}if(a===1){e[t+0]=p,e[t+1]=f,e[t+2]=d,e[t+3]=m;return}if(h!==m||c!==p||l!==f||u!==d){let v=1-a,g=c*p+l*f+u*d+h*m,_=g>=0?1:-1,y=1-g*g;if(y>Number.EPSILON){let x=Math.sqrt(y),b=Math.atan2(x,g*_);v=Math.sin(v*b)/x,a=Math.sin(a*b)/x}let M=a*_;if(c=c*v+p*M,l=l*v+f*M,u=u*v+d*M,h=h*v+m*M,v===1-a){let x=1/Math.sqrt(c*c+l*l+u*u+h*h);c*=x,l*=x,u*=x,h*=x}}e[t]=c,e[t+1]=l,e[t+2]=u,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,i,r,o){let a=n[i],c=n[i+1],l=n[i+2],u=n[i+3],h=r[o],p=r[o+1],f=r[o+2],d=r[o+3];return e[t]=a*d+u*h+c*f-l*p,e[t+1]=c*d+u*p+l*h-a*f,e[t+2]=l*d+u*f+a*p-c*h,e[t+3]=u*d-a*h-c*p-l*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,i=e._y,r=e._z,o=e._order,a=Math.cos,c=Math.sin,l=a(n/2),u=a(i/2),h=a(r/2),p=c(n/2),f=c(i/2),d=c(r/2);switch(o){case"XYZ":this._x=p*u*h+l*f*d,this._y=l*f*h-p*u*d,this._z=l*u*d+p*f*h,this._w=l*u*h-p*f*d;break;case"YXZ":this._x=p*u*h+l*f*d,this._y=l*f*h-p*u*d,this._z=l*u*d-p*f*h,this._w=l*u*h+p*f*d;break;case"ZXY":this._x=p*u*h-l*f*d,this._y=l*f*h+p*u*d,this._z=l*u*d+p*f*h,this._w=l*u*h-p*f*d;break;case"ZYX":this._x=p*u*h-l*f*d,this._y=l*f*h+p*u*d,this._z=l*u*d-p*f*h,this._w=l*u*h+p*f*d;break;case"YZX":this._x=p*u*h+l*f*d,this._y=l*f*h+p*u*d,this._z=l*u*d-p*f*h,this._w=l*u*h-p*f*d;break;case"XZY":this._x=p*u*h-l*f*d,this._y=l*f*h-p*u*d,this._z=l*u*d+p*f*h,this._w=l*u*h+p*f*d;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],i=t[4],r=t[8],o=t[1],a=t[5],c=t[9],l=t[2],u=t[6],h=t[10],p=n+a+h;if(p>0){let f=.5/Math.sqrt(p+1);this._w=.25/f,this._x=(u-c)*f,this._y=(r-l)*f,this._z=(o-i)*f}else if(n>a&&n>h){let f=2*Math.sqrt(1+n-a-h);this._w=(u-c)/f,this._x=.25*f,this._y=(i+o)/f,this._z=(r+l)/f}else if(a>h){let f=2*Math.sqrt(1+a-n-h);this._w=(r-l)/f,this._x=(i+o)/f,this._y=.25*f,this._z=(c+u)/f}else{let f=2*Math.sqrt(1+h-n-a);this._w=(o-i)/f,this._x=(r+l)/f,this._y=(c+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(de(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,i=e._y,r=e._z,o=e._w,a=t._x,c=t._y,l=t._z,u=t._w;return this._x=n*u+o*a+i*l-r*c,this._y=i*u+o*c+r*a-n*l,this._z=r*u+o*l+n*c-i*a,this._w=o*u-n*a-i*c-r*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,i=this._y,r=this._z,o=this._w,a=o*e._w+n*e._x+i*e._y+r*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=n,this._y=i,this._z=r,this;let c=1-a*a;if(c<=Number.EPSILON){let f=1-t;return this._w=f*o+t*this._w,this._x=f*n+t*this._x,this._y=f*i+t*this._y,this._z=f*r+t*this._z,this.normalize(),this}let l=Math.sqrt(c),u=Math.atan2(l,a),h=Math.sin((1-t)*u)/l,p=Math.sin(t*u)/l;return this._w=o*h+this._w*p,this._x=n*h+this._x*p,this._y=i*h+this._y*p,this._z=r*h+this._z*p,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},I=class s{constructor(e=0,t=0,n=0){s.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Jo.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Jo.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*i,this.y=r[1]*t+r[4]*n+r[7]*i,this.z=r[2]*t+r[5]*n+r[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*i+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*i+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*i+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,i=this.z,r=e.x,o=e.y,a=e.z,c=e.w,l=2*(o*i-a*n),u=2*(a*t-r*i),h=2*(r*n-o*t);return this.x=t+c*l+o*h-a*u,this.y=n+c*u+a*l-r*h,this.z=i+c*h+r*u-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*i,this.y=r[1]*t+r[5]*n+r[9]*i,this.z=r[2]*t+r[6]*n+r[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=de(this.x,e.x,t.x),this.y=de(this.y,e.y,t.y),this.z=de(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=de(this.x,e,t),this.y=de(this.y,e,t),this.z=de(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(de(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,i=e.y,r=e.z,o=t.x,a=t.y,c=t.z;return this.x=i*c-r*a,this.y=r*o-n*c,this.z=n*a-i*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return as.copy(this).projectOnVector(e),this.sub(as)}reflect(e){return this.sub(as.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(de(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},as=new I,Jo=new qt,pe=class s{constructor(e,t,n,i,r,o,a,c,l){s.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,o,a,c,l)}set(e,t,n,i,r,o,a,c,l){let u=this.elements;return u[0]=e,u[1]=i,u[2]=a,u[3]=t,u[4]=r,u[5]=c,u[6]=n,u[7]=o,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],u=n[4],h=n[7],p=n[2],f=n[5],d=n[8],m=i[0],v=i[3],g=i[6],_=i[1],y=i[4],M=i[7],x=i[2],b=i[5],w=i[8];return r[0]=o*m+a*_+c*x,r[3]=o*v+a*y+c*b,r[6]=o*g+a*M+c*w,r[1]=l*m+u*_+h*x,r[4]=l*v+u*y+h*b,r[7]=l*g+u*M+h*w,r[2]=p*m+f*_+d*x,r[5]=p*v+f*y+d*b,r[8]=p*g+f*M+d*w,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],u=e[8];return t*o*u-t*a*l-n*r*u+n*a*c+i*r*l-i*o*c}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],u=e[8],h=u*o-a*l,p=a*c-u*r,f=l*r-o*c,d=t*h+n*p+i*f;if(d===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/d;return e[0]=h*m,e[1]=(i*l-u*n)*m,e[2]=(a*n-i*o)*m,e[3]=p*m,e[4]=(u*t-i*c)*m,e[5]=(i*r-a*t)*m,e[6]=f*m,e[7]=(n*c-l*t)*m,e[8]=(o*t-n*r)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+e,-i*l,i*c,-i*(-l*o+c*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(cs.makeScale(e,t)),this}rotate(e){return this.premultiply(cs.makeRotation(-e)),this}translate(e,t){return this.premultiply(cs.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},cs=new pe;function Ma(s){for(let e=s.length-1;e>=0;--e)if(s[e]>=65535)return!0;return!1}function Gs(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}var Ko={};function Hs(s){s in Ko||(Ko[s]=!0,console.warn(s))}var jo=new pe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Qo=new pe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Kc(){let s={enabled:!0,workingColorSpace:Bs,spaces:{},convert:function(i,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===wr&&(i.r=Xt(i.r),i.g=Xt(i.g),i.b=Xt(i.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===wr&&(i.r=Qn(i.r),i.g=Qn(i.g),i.b=Qn(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Dn?Os:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,o){return i.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(i,r){return Hs("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),s.workingToColorSpace(i,r)},toWorkingColorSpace:function(i,r){return Hs("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),s.colorSpaceToWorking(i,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[Bs]:{primaries:e,whitePoint:n,transfer:Os,toXYZ:jo,fromXYZ:Qo,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:lt},outputColorSpaceConfig:{drawingBufferColorSpace:lt}},[lt]:{primaries:e,whitePoint:n,transfer:wr,toXYZ:jo,fromXYZ:Qo,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:lt}}}),s}var _t=Kc();function Xt(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Qn(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var Gn,Ar=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Gn===void 0&&(Gn=Gs("canvas")),Gn.width=e.width,Gn.height=e.height;let i=Gn.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),n=Gn}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Gs("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let i=n.getImageData(0,0,e.width,e.height),r=i.data;for(let o=0;o<r.length;o++)r[o]=Xt(r[o]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Xt(t[n]/255)*255):t[n]=Xt(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},jc=0,Er=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:jc++}),this.uuid=Ln(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let o=0,a=i.length;o<a;o++)i[o].isDataTexture?r.push(ls(i[o].image)):r.push(ls(i[o]))}else r=ls(i);n.url=r}return t||(e.images[this.uuid]=n),n}};function ls(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Ar.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Qc=0,us=new I,En=class s extends An{constructor(e=s.DEFAULT_IMAGE,t=s.DEFAULT_MAPPING,n=_i,i=_i,r=oi,o=Wi,a=so,c=xa,l=s.DEFAULT_ANISOTROPY,u=Dn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Qc++}),this.uuid=Ln(),this.name="",this.source=new Er(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new Y(0,0),this.repeat=new Y(1,1),this.center=new Y(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new pe,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(us).x}get height(){return this.source.getSize(us).y}get depth(){return this.source.getSize(us).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==ro)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case cn:e.x=e.x-Math.floor(e.x);break;case _i:e.x=e.x<0?0:1;break;case ei:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case cn:e.y=e.y-Math.floor(e.y);break;case _i:e.y=e.y<0?0:1;break;case ei:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};En.DEFAULT_IMAGE=null;En.DEFAULT_MAPPING=ro;En.DEFAULT_ANISOTROPY=1;var ti=class s{constructor(e=0,t=0,n=0,i=1){s.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*i+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*i+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*i+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*i+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,r,c=e.elements,l=c[0],u=c[4],h=c[8],p=c[1],f=c[5],d=c[9],m=c[2],v=c[6],g=c[10];if(Math.abs(u-p)<.01&&Math.abs(h-m)<.01&&Math.abs(d-v)<.01){if(Math.abs(u+p)<.1&&Math.abs(h+m)<.1&&Math.abs(d+v)<.1&&Math.abs(l+f+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let y=(l+1)/2,M=(f+1)/2,x=(g+1)/2,b=(u+p)/4,w=(h+m)/4,S=(d+v)/4;return y>M&&y>x?y<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(y),i=b/n,r=w/n):M>x?M<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(M),n=b/i,r=S/i):x<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(x),n=w/r,i=S/r),this.set(n,i,r,t),this}let _=Math.sqrt((v-d)*(v-d)+(h-m)*(h-m)+(p-u)*(p-u));return Math.abs(_)<.001&&(_=1),this.x=(v-d)/_,this.y=(h-m)/_,this.z=(p-u)/_,this.w=Math.acos((l+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=de(this.x,e.x,t.x),this.y=de(this.y,e.y,t.y),this.z=de(this.z,e.z,t.z),this.w=de(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=de(this.x,e,t),this.y=de(this.y,e,t),this.z=de(this.z,e,t),this.w=de(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(de(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};var ln=class{constructor(e=new I(1/0,1/0,1/0),t=new I(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Rt.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Rt.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Rt.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,Rt):Rt.fromBufferAttribute(r,o),Rt.applyMatrix4(e.matrixWorld),this.expandByPoint(Rt);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),ir.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ir.copy(n.boundingBox)),ir.applyMatrix4(e.matrixWorld),this.union(ir)}let i=e.children;for(let r=0,o=i.length;r<o;r++)this.expandByObject(i[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Rt),Rt.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(gi),rr.subVectors(this.max,gi),Hn.subVectors(e.a,gi),Wn.subVectors(e.b,gi),Xn.subVectors(e.c,gi),nn.subVectors(Wn,Hn),rn.subVectors(Xn,Wn),bn.subVectors(Hn,Xn);let t=[0,-nn.z,nn.y,0,-rn.z,rn.y,0,-bn.z,bn.y,nn.z,0,-nn.x,rn.z,0,-rn.x,bn.z,0,-bn.x,-nn.y,nn.x,0,-rn.y,rn.x,0,-bn.y,bn.x,0];return!hs(t,Hn,Wn,Xn,rr)||(t=[1,0,0,0,1,0,0,0,1],!hs(t,Hn,Wn,Xn,rr))?!1:(sr.crossVectors(nn,rn),t=[sr.x,sr.y,sr.z],hs(t,Hn,Wn,Xn,rr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Rt).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Rt).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(zt[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),zt[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),zt[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),zt[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),zt[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),zt[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),zt[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),zt[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(zt),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},zt=[new I,new I,new I,new I,new I,new I,new I,new I],Rt=new I,ir=new ln,Hn=new I,Wn=new I,Xn=new I,nn=new I,rn=new I,bn=new I,gi=new I,rr=new I,sr=new I,Mn=new I;function hs(s,e,t,n,i){for(let r=0,o=s.length-3;r<=o;r+=3){Mn.fromArray(s,r);let a=i.x*Math.abs(Mn.x)+i.y*Math.abs(Mn.y)+i.z*Math.abs(Mn.z),c=e.dot(Mn),l=t.dot(Mn),u=n.dot(Mn);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>a)return!1}return!0}var el=new ln,vi=new I,fs=new I,Ri=class{constructor(e=new I,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):el.setFromPoints(e).getCenter(n);let i=0;for(let r=0,o=e.length;r<o;r++)i=Math.max(i,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;vi.subVectors(e,this.center);let t=vi.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(vi,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(fs.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(vi.copy(e.center).add(fs)),this.expandByPoint(vi.copy(e.center).sub(fs))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Vt=new I,ds=new I,or=new I,sn=new I,ps=new I,ar=new I,ms=new I,Cn=class{constructor(e=new I,t=new I(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Vt)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Vt.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Vt.copy(this.origin).addScaledVector(this.direction,t),Vt.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){ds.copy(e).add(t).multiplyScalar(.5),or.copy(t).sub(e).normalize(),sn.copy(this.origin).sub(ds);let r=e.distanceTo(t)*.5,o=-this.direction.dot(or),a=sn.dot(this.direction),c=-sn.dot(or),l=sn.lengthSq(),u=Math.abs(1-o*o),h,p,f,d;if(u>0)if(h=o*c-a,p=o*a-c,d=r*u,h>=0)if(p>=-d)if(p<=d){let m=1/u;h*=m,p*=m,f=h*(h+o*p+2*a)+p*(o*h+p+2*c)+l}else p=r,h=Math.max(0,-(o*p+a)),f=-h*h+p*(p+2*c)+l;else p=-r,h=Math.max(0,-(o*p+a)),f=-h*h+p*(p+2*c)+l;else p<=-d?(h=Math.max(0,-(-o*r+a)),p=h>0?-r:Math.min(Math.max(-r,-c),r),f=-h*h+p*(p+2*c)+l):p<=d?(h=0,p=Math.min(Math.max(-r,-c),r),f=p*(p+2*c)+l):(h=Math.max(0,-(o*r+a)),p=h>0?r:Math.min(Math.max(-r,-c),r),f=-h*h+p*(p+2*c)+l);else p=o>0?-r:r,h=Math.max(0,-(o*p+a)),f=-h*h+p*(p+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,h),i&&i.copy(ds).addScaledVector(or,p),f}intersectSphere(e,t){Vt.subVectors(e.center,this.origin);let n=Vt.dot(this.direction),i=Vt.dot(Vt)-n*n,r=e.radius*e.radius;if(i>r)return null;let o=Math.sqrt(r-i),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,r,o,a,c,l=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,p=this.origin;return l>=0?(n=(e.min.x-p.x)*l,i=(e.max.x-p.x)*l):(n=(e.max.x-p.x)*l,i=(e.min.x-p.x)*l),u>=0?(r=(e.min.y-p.y)*u,o=(e.max.y-p.y)*u):(r=(e.max.y-p.y)*u,o=(e.min.y-p.y)*u),n>o||r>i||((r>n||isNaN(n))&&(n=r),(o<i||isNaN(i))&&(i=o),h>=0?(a=(e.min.z-p.z)*h,c=(e.max.z-p.z)*h):(a=(e.max.z-p.z)*h,c=(e.min.z-p.z)*h),n>c||a>i)||((a>n||n!==n)&&(n=a),(c<i||i!==i)&&(i=c),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,Vt)!==null}intersectTriangle(e,t,n,i,r){ps.subVectors(t,e),ar.subVectors(n,e),ms.crossVectors(ps,ar);let o=this.direction.dot(ms),a;if(o>0){if(i)return null;a=1}else if(o<0)a=-1,o=-o;else return null;sn.subVectors(this.origin,e);let c=a*this.direction.dot(ar.crossVectors(sn,ar));if(c<0)return null;let l=a*this.direction.dot(ps.cross(sn));if(l<0||c+l>o)return null;let u=-a*sn.dot(ms);return u<0?null:this.at(u/o,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ft=class s{constructor(e,t,n,i,r,o,a,c,l,u,h,p,f,d,m,v){s.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,o,a,c,l,u,h,p,f,d,m,v)}set(e,t,n,i,r,o,a,c,l,u,h,p,f,d,m,v){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=i,g[1]=r,g[5]=o,g[9]=a,g[13]=c,g[2]=l,g[6]=u,g[10]=h,g[14]=p,g[3]=f,g[7]=d,g[11]=m,g[15]=v,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,i=1/qn.setFromMatrixColumn(e,0).length(),r=1/qn.setFromMatrixColumn(e,1).length(),o=1/qn.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,i=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(i),l=Math.sin(i),u=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){let p=o*u,f=o*h,d=a*u,m=a*h;t[0]=c*u,t[4]=-c*h,t[8]=l,t[1]=f+d*l,t[5]=p-m*l,t[9]=-a*c,t[2]=m-p*l,t[6]=d+f*l,t[10]=o*c}else if(e.order==="YXZ"){let p=c*u,f=c*h,d=l*u,m=l*h;t[0]=p+m*a,t[4]=d*a-f,t[8]=o*l,t[1]=o*h,t[5]=o*u,t[9]=-a,t[2]=f*a-d,t[6]=m+p*a,t[10]=o*c}else if(e.order==="ZXY"){let p=c*u,f=c*h,d=l*u,m=l*h;t[0]=p-m*a,t[4]=-o*h,t[8]=d+f*a,t[1]=f+d*a,t[5]=o*u,t[9]=m-p*a,t[2]=-o*l,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){let p=o*u,f=o*h,d=a*u,m=a*h;t[0]=c*u,t[4]=d*l-f,t[8]=p*l+m,t[1]=c*h,t[5]=m*l+p,t[9]=f*l-d,t[2]=-l,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){let p=o*c,f=o*l,d=a*c,m=a*l;t[0]=c*u,t[4]=m-p*h,t[8]=d*h+f,t[1]=h,t[5]=o*u,t[9]=-a*u,t[2]=-l*u,t[6]=f*h+d,t[10]=p-m*h}else if(e.order==="XZY"){let p=o*c,f=o*l,d=a*c,m=a*l;t[0]=c*u,t[4]=-h,t[8]=l*u,t[1]=p*h+m,t[5]=o*u,t[9]=f*h-d,t[2]=d*h-f,t[6]=a*u,t[10]=m*h+p}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(tl,e,nl)}lookAt(e,t,n){let i=this.elements;return ut.subVectors(e,t),ut.lengthSq()===0&&(ut.z=1),ut.normalize(),on.crossVectors(n,ut),on.lengthSq()===0&&(Math.abs(n.z)===1?ut.x+=1e-4:ut.z+=1e-4,ut.normalize(),on.crossVectors(n,ut)),on.normalize(),cr.crossVectors(ut,on),i[0]=on.x,i[4]=cr.x,i[8]=ut.x,i[1]=on.y,i[5]=cr.y,i[9]=ut.y,i[2]=on.z,i[6]=cr.z,i[10]=ut.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],u=n[1],h=n[5],p=n[9],f=n[13],d=n[2],m=n[6],v=n[10],g=n[14],_=n[3],y=n[7],M=n[11],x=n[15],b=i[0],w=i[4],S=i[8],T=i[12],A=i[1],E=i[5],P=i[9],R=i[13],C=i[2],U=i[6],D=i[10],L=i[14],z=i[3],N=i[7],O=i[11],F=i[15];return r[0]=o*b+a*A+c*C+l*z,r[4]=o*w+a*E+c*U+l*N,r[8]=o*S+a*P+c*D+l*O,r[12]=o*T+a*R+c*L+l*F,r[1]=u*b+h*A+p*C+f*z,r[5]=u*w+h*E+p*U+f*N,r[9]=u*S+h*P+p*D+f*O,r[13]=u*T+h*R+p*L+f*F,r[2]=d*b+m*A+v*C+g*z,r[6]=d*w+m*E+v*U+g*N,r[10]=d*S+m*P+v*D+g*O,r[14]=d*T+m*R+v*L+g*F,r[3]=_*b+y*A+M*C+x*z,r[7]=_*w+y*E+M*U+x*N,r[11]=_*S+y*P+M*D+x*O,r[15]=_*T+y*R+M*L+x*F,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],i=e[8],r=e[12],o=e[1],a=e[5],c=e[9],l=e[13],u=e[2],h=e[6],p=e[10],f=e[14],d=e[3],m=e[7],v=e[11],g=e[15];return d*(+r*c*h-i*l*h-r*a*p+n*l*p+i*a*f-n*c*f)+m*(+t*c*f-t*l*p+r*o*p-i*o*f+i*l*u-r*c*u)+v*(+t*l*h-t*a*f-r*o*h+n*o*f+r*a*u-n*l*u)+g*(-i*a*u-t*c*h+t*a*p+i*o*h-n*o*p+n*c*u)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],u=e[8],h=e[9],p=e[10],f=e[11],d=e[12],m=e[13],v=e[14],g=e[15],_=h*v*l-m*p*l+m*c*f-a*v*f-h*c*g+a*p*g,y=d*p*l-u*v*l-d*c*f+o*v*f+u*c*g-o*p*g,M=u*m*l-d*h*l+d*a*f-o*m*f-u*a*g+o*h*g,x=d*h*c-u*m*c-d*a*p+o*m*p+u*a*v-o*h*v,b=t*_+n*y+i*M+r*x;if(b===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let w=1/b;return e[0]=_*w,e[1]=(m*p*r-h*v*r-m*i*f+n*v*f+h*i*g-n*p*g)*w,e[2]=(a*v*r-m*c*r+m*i*l-n*v*l-a*i*g+n*c*g)*w,e[3]=(h*c*r-a*p*r-h*i*l+n*p*l+a*i*f-n*c*f)*w,e[4]=y*w,e[5]=(u*v*r-d*p*r+d*i*f-t*v*f-u*i*g+t*p*g)*w,e[6]=(d*c*r-o*v*r-d*i*l+t*v*l+o*i*g-t*c*g)*w,e[7]=(o*p*r-u*c*r+u*i*l-t*p*l-o*i*f+t*c*f)*w,e[8]=M*w,e[9]=(d*h*r-u*m*r-d*n*f+t*m*f+u*n*g-t*h*g)*w,e[10]=(o*m*r-d*a*r+d*n*l-t*m*l-o*n*g+t*a*g)*w,e[11]=(u*a*r-o*h*r-u*n*l+t*h*l+o*n*f-t*a*f)*w,e[12]=x*w,e[13]=(u*m*i-d*h*i+d*n*p-t*m*p-u*n*v+t*h*v)*w,e[14]=(d*a*i-o*m*i-d*n*c+t*m*c+o*n*v-t*a*v)*w,e[15]=(o*h*i-u*a*i+u*n*c-t*h*c-o*n*p+t*a*p)*w,this}scale(e){let t=this.elements,n=e.x,i=e.y,r=e.z;return t[0]*=n,t[4]*=i,t[8]*=r,t[1]*=n,t[5]*=i,t[9]*=r,t[2]*=n,t[6]*=i,t[10]*=r,t[3]*=n,t[7]*=i,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),i=Math.sin(t),r=1-n,o=e.x,a=e.y,c=e.z,l=r*o,u=r*a;return this.set(l*o+n,l*a-i*c,l*c+i*a,0,l*a+i*c,u*a+n,u*c-i*o,0,l*c-i*a,u*c+i*o,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,r,o){return this.set(1,n,r,0,e,1,o,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){let i=this.elements,r=t._x,o=t._y,a=t._z,c=t._w,l=r+r,u=o+o,h=a+a,p=r*l,f=r*u,d=r*h,m=o*u,v=o*h,g=a*h,_=c*l,y=c*u,M=c*h,x=n.x,b=n.y,w=n.z;return i[0]=(1-(m+g))*x,i[1]=(f+M)*x,i[2]=(d-y)*x,i[3]=0,i[4]=(f-M)*b,i[5]=(1-(p+g))*b,i[6]=(v+_)*b,i[7]=0,i[8]=(d+y)*w,i[9]=(v-_)*w,i[10]=(1-(p+m))*w,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){let i=this.elements,r=qn.set(i[0],i[1],i[2]).length(),o=qn.set(i[4],i[5],i[6]).length(),a=qn.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),e.x=i[12],e.y=i[13],e.z=i[14],It.copy(this);let l=1/r,u=1/o,h=1/a;return It.elements[0]*=l,It.elements[1]*=l,It.elements[2]*=l,It.elements[4]*=u,It.elements[5]*=u,It.elements[6]*=u,It.elements[8]*=h,It.elements[9]*=h,It.elements[10]*=h,t.setFromRotationMatrix(It),n.x=r,n.y=o,n.z=a,this}makePerspective(e,t,n,i,r,o,a=bi,c=!1){let l=this.elements,u=2*r/(t-e),h=2*r/(n-i),p=(t+e)/(t-e),f=(n+i)/(n-i),d,m;if(c)d=r/(o-r),m=o*r/(o-r);else if(a===bi)d=-(o+r)/(o-r),m=-2*o*r/(o-r);else if(a===Vs)d=-o/(o-r),m=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=u,l[4]=0,l[8]=p,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=d,l[14]=m,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,i,r,o,a=bi,c=!1){let l=this.elements,u=2/(t-e),h=2/(n-i),p=-(t+e)/(t-e),f=-(n+i)/(n-i),d,m;if(c)d=1/(o-r),m=o/(o-r);else if(a===bi)d=-2/(o-r),m=-(o+r)/(o-r);else if(a===Vs)d=-1/(o-r),m=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=u,l[4]=0,l[8]=0,l[12]=p,l[1]=0,l[5]=h,l[9]=0,l[13]=f,l[2]=0,l[6]=0,l[10]=d,l[14]=m,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},qn=new I,It=new ft,tl=new I(0,0,0),nl=new I(1,1,1),on=new I,cr=new I,ut=new I,ea=new ft,ta=new qt,Rn=class s{constructor(e=0,t=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let i=e.elements,r=i[0],o=i[4],a=i[8],c=i[1],l=i[5],u=i[9],h=i[2],p=i[6],f=i[10];switch(t){case"XYZ":this._y=Math.asin(de(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(p,l),this._z=0);break;case"YXZ":this._x=Math.asin(-de(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(de(p,-1,1)),Math.abs(p)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-de(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(p,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(de(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-de(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(p,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return ea.makeRotationFromQuaternion(e),this.setFromRotationMatrix(ea,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ta.setFromEuler(this),this.setFromQuaternion(ta,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Rn.DEFAULT_ORDER="XYZ";var Ii=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},il=0,na=new I,Yn=new qt,Gt=new ft,lr=new I,xi=new I,rl=new I,sl=new qt,ia=new I(1,0,0),ra=new I(0,1,0),sa=new I(0,0,1),oa={type:"added"},ol={type:"removed"},Zn={type:"childadded",child:null},gs={type:"childremoved",child:null},Ut=class s extends An{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:il++}),this.uuid=Ln(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let e=new I,t=new Rn,n=new qt,i=new I(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new ft},normalMatrix:{value:new pe}}),this.matrix=new ft,this.matrixWorld=new ft,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ii,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Yn.setFromAxisAngle(e,t),this.quaternion.multiply(Yn),this}rotateOnWorldAxis(e,t){return Yn.setFromAxisAngle(e,t),this.quaternion.premultiply(Yn),this}rotateX(e){return this.rotateOnAxis(ia,e)}rotateY(e){return this.rotateOnAxis(ra,e)}rotateZ(e){return this.rotateOnAxis(sa,e)}translateOnAxis(e,t){return na.copy(e).applyQuaternion(this.quaternion),this.position.add(na.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ia,e)}translateY(e){return this.translateOnAxis(ra,e)}translateZ(e){return this.translateOnAxis(sa,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Gt.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?lr.copy(e):lr.set(e,t,n);let i=this.parent;this.updateWorldMatrix(!0,!1),xi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Gt.lookAt(xi,lr,this.up):Gt.lookAt(lr,xi,this.up),this.quaternion.setFromRotationMatrix(Gt),i&&(Gt.extractRotation(i.matrixWorld),Yn.setFromRotationMatrix(Gt),this.quaternion.premultiply(Yn.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(oa),Zn.child=e,this.dispatchEvent(Zn),Zn.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(ol),gs.child=e,this.dispatchEvent(gs),gs.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Gt.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Gt.multiply(e.parent.matrixWorld)),e.applyMatrix4(Gt),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(oa),Zn.child=e,this.dispatchEvent(Zn),Zn.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let i=this.children;for(let r=0,o=i.length;r<o;r++)i[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xi,e,rl),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xi,sl,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let i=this.children;for(let r=0,o=i.length;r<o;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(a=>({...a})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(e),i.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){let h=c[l];r(e.shapes,h)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(e.materials,this.material[c]));i.material=a}else i.material=r(e.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];i.animations.push(r(e.animations,c))}}if(t){let a=o(e.geometries),c=o(e.materials),l=o(e.textures),u=o(e.images),h=o(e.shapes),p=o(e.skeletons),f=o(e.animations),d=o(e.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),p.length>0&&(n.skeletons=p),f.length>0&&(n.animations=f),d.length>0&&(n.nodes=d)}return n.object=i,n;function o(a){let c=[];for(let l in a){let u=a[l];delete u.metadata,c.push(u)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let i=e.children[n];this.add(i.clone())}return this}};Ut.DEFAULT_UP=new I(0,1,0);Ut.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ut.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Pt=new I,Ht=new I,vs=new I,Wt=new I,$n=new I,Jn=new I,aa=new I,xs=new I,ys=new I,_s=new I,bs=new ti,Ms=new ti,Ss=new ti,Bt=class s{constructor(e=new I,t=new I,n=new I){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),Pt.subVectors(e,t),i.cross(Pt);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(e,t,n,i,r){Pt.subVectors(i,t),Ht.subVectors(n,t),vs.subVectors(e,t);let o=Pt.dot(Pt),a=Pt.dot(Ht),c=Pt.dot(vs),l=Ht.dot(Ht),u=Ht.dot(vs),h=o*l-a*a;if(h===0)return r.set(0,0,0),null;let p=1/h,f=(l*c-a*u)*p,d=(o*u-a*c)*p;return r.set(1-f-d,d,f)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,Wt)===null?!1:Wt.x>=0&&Wt.y>=0&&Wt.x+Wt.y<=1}static getInterpolation(e,t,n,i,r,o,a,c){return this.getBarycoord(e,t,n,i,Wt)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Wt.x),c.addScaledVector(o,Wt.y),c.addScaledVector(a,Wt.z),c)}static getInterpolatedAttribute(e,t,n,i,r,o){return bs.setScalar(0),Ms.setScalar(0),Ss.setScalar(0),bs.fromBufferAttribute(e,t),Ms.fromBufferAttribute(e,n),Ss.fromBufferAttribute(e,i),o.setScalar(0),o.addScaledVector(bs,r.x),o.addScaledVector(Ms,r.y),o.addScaledVector(Ss,r.z),o}static isFrontFacing(e,t,n,i){return Pt.subVectors(n,t),Ht.subVectors(e,t),Pt.cross(Ht).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Pt.subVectors(this.c,this.b),Ht.subVectors(this.a,this.b),Pt.cross(Ht).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return s.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return s.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,r){return s.getInterpolation(e,this.a,this.b,this.c,t,n,i,r)}containsPoint(e){return s.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return s.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,i=this.b,r=this.c,o,a;$n.subVectors(i,n),Jn.subVectors(r,n),xs.subVectors(e,n);let c=$n.dot(xs),l=Jn.dot(xs);if(c<=0&&l<=0)return t.copy(n);ys.subVectors(e,i);let u=$n.dot(ys),h=Jn.dot(ys);if(u>=0&&h<=u)return t.copy(i);let p=c*h-u*l;if(p<=0&&c>=0&&u<=0)return o=c/(c-u),t.copy(n).addScaledVector($n,o);_s.subVectors(e,r);let f=$n.dot(_s),d=Jn.dot(_s);if(d>=0&&f<=d)return t.copy(r);let m=f*l-c*d;if(m<=0&&l>=0&&d<=0)return a=l/(l-d),t.copy(n).addScaledVector(Jn,a);let v=u*d-f*h;if(v<=0&&h-u>=0&&f-d>=0)return aa.subVectors(r,i),a=(h-u)/(h-u+(f-d)),t.copy(i).addScaledVector(aa,a);let g=1/(v+m+p);return o=m*g,a=p*g,t.copy(n).addScaledVector($n,o).addScaledVector(Jn,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Sa={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},an={h:0,s:0,l:0},ur={h:0,s:0,l:0};function ws(s,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?s+(e-s)*6*t:t<1/2?e:t<2/3?s+(e-s)*6*(2/3-t):s}var Ce=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=lt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,_t.colorSpaceToWorking(this,t),this}setRGB(e,t,n,i=_t.workingColorSpace){return this.r=e,this.g=t,this.b=n,_t.colorSpaceToWorking(this,i),this}setHSL(e,t,n,i=_t.workingColorSpace){if(e=ao(e,1),t=de(t,0,1),n=de(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=ws(o,r,e+1/3),this.g=ws(o,r,e),this.b=ws(o,r,e-1/3)}return _t.colorSpaceToWorking(this,i),this}setStyle(e,t=lt){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=i[1],a=i[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=i[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=lt){let n=Sa[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Xt(e.r),this.g=Xt(e.g),this.b=Xt(e.b),this}copyLinearToSRGB(e){return this.r=Qn(e.r),this.g=Qn(e.g),this.b=Qn(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=lt){return _t.workingToColorSpace(nt.copy(this),e),Math.round(de(nt.r*255,0,255))*65536+Math.round(de(nt.g*255,0,255))*256+Math.round(de(nt.b*255,0,255))}getHexString(e=lt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=_t.workingColorSpace){_t.workingToColorSpace(nt.copy(this),t);let n=nt.r,i=nt.g,r=nt.b,o=Math.max(n,i,r),a=Math.min(n,i,r),c,l,u=(a+o)/2;if(a===o)c=0,l=0;else{let h=o-a;switch(l=u<=.5?h/(o+a):h/(2-o-a),o){case n:c=(i-r)/h+(i<r?6:0);break;case i:c=(r-n)/h+2;break;case r:c=(n-i)/h+4;break}c/=6}return e.h=c,e.s=l,e.l=u,e}getRGB(e,t=_t.workingColorSpace){return _t.workingToColorSpace(nt.copy(this),t),e.r=nt.r,e.g=nt.g,e.b=nt.b,e}getStyle(e=lt){_t.workingToColorSpace(nt.copy(this),e);let t=nt.r,n=nt.g,i=nt.b;return e!==lt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(an),this.setHSL(an.h+e,an.s+t,an.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(an),e.getHSL(ur);let n=Si(an.h,ur.h,t),i=Si(an.s,ur.s,t),r=Si(an.l,ur.l,t);return this.setHSL(n,i,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,i=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*i,this.g=r[1]*t+r[4]*n+r[7]*i,this.b=r[2]*t+r[5]*n+r[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},nt=new Ce;Ce.NAMES=Sa;var al=0,Pi=class extends An{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:al++}),this.uuid=Ln(),this.name="",this.type="Material",this.blending=Is,this.side=Ai,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Us,this.blendDst=Ds,this.blendEquation=Ps,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ce(0,0,0),this.blendAlpha=0,this.depthFunc=Ei,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ks,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=wn,this.stencilZFail=wn,this.stencilZPass=wn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Is&&(n.blending=this.blending),this.side!==Ai&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Us&&(n.blendSrc=this.blendSrc),this.blendDst!==Ds&&(n.blendDst=this.blendDst),this.blendEquation!==Ps&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Ei&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==ks&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==wn&&(n.stencilFail=this.stencilFail),this.stencilZFail!==wn&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==wn&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(t){let r=i(e.textures),o=i(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let i=t.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Ui=class extends Pi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ce(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Rn,this.combine=va,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var Ye=new I,hr=new Y,cl=0,De=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:cl++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=zs,this.updateRanges=[],this.gpuType=ya,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)hr.fromBufferAttribute(this,t),hr.applyMatrix3(e),this.setXY(t,hr.x,hr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Ye.fromBufferAttribute(this,t),Ye.applyMatrix3(e),this.setXYZ(t,Ye.x,Ye.y,Ye.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Ye.fromBufferAttribute(this,t),Ye.applyMatrix4(e),this.setXYZ(t,Ye.x,Ye.y,Ye.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Ye.fromBufferAttribute(this,t),Ye.applyNormalMatrix(e),this.setXYZ(t,Ye.x,Ye.y,Ye.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Ye.fromBufferAttribute(this,t),Ye.transformDirection(e),this.setXYZ(t,Ye.x,Ye.y,Ye.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=jn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=st(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=jn(t,this.array)),t}setX(e,t){return this.normalized&&(t=st(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=jn(t,this.array)),t}setY(e,t){return this.normalized&&(t=st(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=jn(t,this.array)),t}setZ(e,t){return this.normalized&&(t=st(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=jn(t,this.array)),t}setW(e,t){return this.normalized&&(t=st(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=st(t,this.array),n=st(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=st(t,this.array),n=st(n,this.array),i=st(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e*=this.itemSize,this.normalized&&(t=st(t,this.array),n=st(n,this.array),i=st(i,this.array),r=st(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==zs&&(e.usage=this.usage),e}};var Di=class extends De{constructor(e,t,n){super(new Uint8Array(e),t,n)}};var Cr=class extends De{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Rr=class extends De{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var ee=class extends De{constructor(e,t,n){super(new Float32Array(e),t,n)}},ll=0,yt=new ft,Ts=new Ut,Kn=new I,ht=new ln,yi=new ln,Qe=new I,Ve=class s extends An{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ll++}),this.uuid=Ln(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Ma(e)?Rr:Cr)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new pe().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return yt.makeRotationFromQuaternion(e),this.applyMatrix4(yt),this}rotateX(e){return yt.makeRotationX(e),this.applyMatrix4(yt),this}rotateY(e){return yt.makeRotationY(e),this.applyMatrix4(yt),this}rotateZ(e){return yt.makeRotationZ(e),this.applyMatrix4(yt),this}translate(e,t,n){return yt.makeTranslation(e,t,n),this.applyMatrix4(yt),this}scale(e,t,n){return yt.makeScale(e,t,n),this.applyMatrix4(yt),this}lookAt(e){return Ts.lookAt(e),Ts.updateMatrix(),this.applyMatrix4(Ts.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Kn).negate(),this.translate(Kn.x,Kn.y,Kn.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let i=0,r=e.length;i<r;i++){let o=e[i];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new ee(n,3))}else{let n=Math.min(e.length,t.count);for(let i=0;i<n;i++){let r=e[i];t.setXYZ(i,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ln);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new I(-1/0,-1/0,-1/0),new I(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){let r=t[n];ht.setFromBufferAttribute(r),this.morphTargetsRelative?(Qe.addVectors(this.boundingBox.min,ht.min),this.boundingBox.expandByPoint(Qe),Qe.addVectors(this.boundingBox.max,ht.max),this.boundingBox.expandByPoint(Qe)):(this.boundingBox.expandByPoint(ht.min),this.boundingBox.expandByPoint(ht.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ri);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new I,1/0);return}if(e){let n=this.boundingSphere.center;if(ht.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];yi.setFromBufferAttribute(a),this.morphTargetsRelative?(Qe.addVectors(ht.min,yi.min),ht.expandByPoint(Qe),Qe.addVectors(ht.max,yi.max),ht.expandByPoint(Qe)):(ht.expandByPoint(yi.min),ht.expandByPoint(yi.max))}ht.getCenter(n);let i=0;for(let r=0,o=e.count;r<o;r++)Qe.fromBufferAttribute(e,r),i=Math.max(i,n.distanceToSquared(Qe));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],c=this.morphTargetsRelative;for(let l=0,u=a.count;l<u;l++)Qe.fromBufferAttribute(a,l),c&&(Kn.fromBufferAttribute(e,l),Qe.add(Kn)),i=Math.max(i,n.distanceToSquared(Qe))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,i=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new De(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],c=[];for(let S=0;S<n.count;S++)a[S]=new I,c[S]=new I;let l=new I,u=new I,h=new I,p=new Y,f=new Y,d=new Y,m=new I,v=new I;function g(S,T,A){l.fromBufferAttribute(n,S),u.fromBufferAttribute(n,T),h.fromBufferAttribute(n,A),p.fromBufferAttribute(r,S),f.fromBufferAttribute(r,T),d.fromBufferAttribute(r,A),u.sub(l),h.sub(l),f.sub(p),d.sub(p);let E=1/(f.x*d.y-d.x*f.y);isFinite(E)&&(m.copy(u).multiplyScalar(d.y).addScaledVector(h,-f.y).multiplyScalar(E),v.copy(h).multiplyScalar(f.x).addScaledVector(u,-d.x).multiplyScalar(E),a[S].add(m),a[T].add(m),a[A].add(m),c[S].add(v),c[T].add(v),c[A].add(v))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let S=0,T=_.length;S<T;++S){let A=_[S],E=A.start,P=A.count;for(let R=E,C=E+P;R<C;R+=3)g(e.getX(R+0),e.getX(R+1),e.getX(R+2))}let y=new I,M=new I,x=new I,b=new I;function w(S){x.fromBufferAttribute(i,S),b.copy(x);let T=a[S];y.copy(T),y.sub(x.multiplyScalar(x.dot(T))).normalize(),M.crossVectors(b,T);let E=M.dot(c[S])<0?-1:1;o.setXYZW(S,y.x,y.y,y.z,E)}for(let S=0,T=_.length;S<T;++S){let A=_[S],E=A.start,P=A.count;for(let R=E,C=E+P;R<C;R+=3)w(e.getX(R+0)),w(e.getX(R+1)),w(e.getX(R+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new De(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let p=0,f=n.count;p<f;p++)n.setXYZ(p,0,0,0);let i=new I,r=new I,o=new I,a=new I,c=new I,l=new I,u=new I,h=new I;if(e)for(let p=0,f=e.count;p<f;p+=3){let d=e.getX(p+0),m=e.getX(p+1),v=e.getX(p+2);i.fromBufferAttribute(t,d),r.fromBufferAttribute(t,m),o.fromBufferAttribute(t,v),u.subVectors(o,r),h.subVectors(i,r),u.cross(h),a.fromBufferAttribute(n,d),c.fromBufferAttribute(n,m),l.fromBufferAttribute(n,v),a.add(u),c.add(u),l.add(u),n.setXYZ(d,a.x,a.y,a.z),n.setXYZ(m,c.x,c.y,c.z),n.setXYZ(v,l.x,l.y,l.z)}else for(let p=0,f=t.count;p<f;p+=3)i.fromBufferAttribute(t,p+0),r.fromBufferAttribute(t,p+1),o.fromBufferAttribute(t,p+2),u.subVectors(o,r),h.subVectors(i,r),u.cross(h),n.setXYZ(p+0,u.x,u.y,u.z),n.setXYZ(p+1,u.x,u.y,u.z),n.setXYZ(p+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Qe.fromBufferAttribute(e,t),Qe.normalize(),e.setXYZ(t,Qe.x,Qe.y,Qe.z)}toNonIndexed(){function e(a,c){let l=a.array,u=a.itemSize,h=a.normalized,p=new l.constructor(c.length*u),f=0,d=0;for(let m=0,v=c.length;m<v;m++){a.isInterleavedBufferAttribute?f=c[m]*a.data.stride+a.offset:f=c[m]*u;for(let g=0;g<u;g++)p[d++]=l[f++]}return new De(p,u,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new s,n=this.index.array,i=this.attributes;for(let a in i){let c=i[a],l=e(c,n);t.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let u=0,h=l.length;u<h;u++){let p=l[u],f=e(p,n);c.push(f)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let i={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],u=[];for(let h=0,p=l.length;h<p;h++){let f=l[h];u.push(f.toJSON(e.data))}u.length>0&&(i[c]=u,r=!0)}r&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let i=e.attributes;for(let l in i){let u=i[l];this.setAttribute(l,u.clone(t))}let r=e.morphAttributes;for(let l in r){let u=[],h=r[l];for(let p=0,f=h.length;p<f;p++)u.push(h[p].clone(t));this.morphAttributes[l]=u}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let l=0,u=o.length;l<u;l++){let h=o[l];this.addGroup(h.start,h.count,h.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},ca=new ft,Sn=new Cn,fr=new Ri,la=new I,dr=new I,pr=new I,mr=new I,As=new I,gr=new I,ua=new I,vr=new I,le=class extends Ut{constructor(e=new Ve,t=new Ui){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){let a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(i,e);let a=this.morphTargetInfluences;if(r&&a){gr.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let u=a[c],h=r[c];u!==0&&(As.fromBufferAttribute(h,e),o?gr.addScaledVector(As,u):gr.addScaledVector(As.sub(t),u))}t.add(gr)}return t}raycast(e,t){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),fr.copy(n.boundingSphere),fr.applyMatrix4(r),Sn.copy(e.ray).recast(e.near),!(fr.containsPoint(Sn.origin)===!1&&(Sn.intersectSphere(fr,la)===null||Sn.origin.distanceToSquared(la)>(e.far-e.near)**2))&&(ca.copy(r).invert(),Sn.copy(e.ray).applyMatrix4(ca),!(n.boundingBox!==null&&Sn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Sn)))}_computeIntersections(e,t,n){let i,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,p=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let d=0,m=p.length;d<m;d++){let v=p[d],g=o[v.materialIndex],_=Math.max(v.start,f.start),y=Math.min(a.count,Math.min(v.start+v.count,f.start+f.count));for(let M=_,x=y;M<x;M+=3){let b=a.getX(M),w=a.getX(M+1),S=a.getX(M+2);i=xr(this,g,e,n,l,u,h,b,w,S),i&&(i.faceIndex=Math.floor(M/3),i.face.materialIndex=v.materialIndex,t.push(i))}}else{let d=Math.max(0,f.start),m=Math.min(a.count,f.start+f.count);for(let v=d,g=m;v<g;v+=3){let _=a.getX(v),y=a.getX(v+1),M=a.getX(v+2);i=xr(this,o,e,n,l,u,h,_,y,M),i&&(i.faceIndex=Math.floor(v/3),t.push(i))}}else if(c!==void 0)if(Array.isArray(o))for(let d=0,m=p.length;d<m;d++){let v=p[d],g=o[v.materialIndex],_=Math.max(v.start,f.start),y=Math.min(c.count,Math.min(v.start+v.count,f.start+f.count));for(let M=_,x=y;M<x;M+=3){let b=M,w=M+1,S=M+2;i=xr(this,g,e,n,l,u,h,b,w,S),i&&(i.faceIndex=Math.floor(M/3),i.face.materialIndex=v.materialIndex,t.push(i))}}else{let d=Math.max(0,f.start),m=Math.min(c.count,f.start+f.count);for(let v=d,g=m;v<g;v+=3){let _=v,y=v+1,M=v+2;i=xr(this,o,e,n,l,u,h,_,y,M),i&&(i.faceIndex=Math.floor(v/3),t.push(i))}}}};function ul(s,e,t,n,i,r,o,a){let c;if(e.side===Js?c=n.intersectTriangle(o,r,i,!0,a):c=n.intersectTriangle(i,r,o,e.side===Ai,a),c===null)return null;vr.copy(a),vr.applyMatrix4(s.matrixWorld);let l=t.ray.origin.distanceTo(vr);return l<t.near||l>t.far?null:{distance:l,point:vr.clone(),object:s}}function xr(s,e,t,n,i,r,o,a,c,l){s.getVertexPosition(a,dr),s.getVertexPosition(c,pr),s.getVertexPosition(l,mr);let u=ul(s,e,t,n,dr,pr,mr,ua);if(u){let h=new I;Bt.getBarycoord(ua,dr,pr,mr,h),i&&(u.uv=Bt.getInterpolatedAttribute(i,a,c,l,h,new Y)),r&&(u.uv1=Bt.getInterpolatedAttribute(r,a,c,l,h,new Y)),o&&(u.normal=Bt.getInterpolatedAttribute(o,a,c,l,h,new I),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let p={a,b:c,c:l,normal:new I,materialIndex:0};Bt.getNormal(dr,pr,mr,p.normal),u.face=p,u.barycoord=h}return u}var ot=class s extends Ve{constructor(e=1,t=1,n=1,i=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:r,depthSegments:o};let a=this;i=Math.floor(i),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],u=[],h=[],p=0,f=0;d("z","y","x",-1,-1,n,t,e,o,r,0),d("z","y","x",1,-1,n,t,-e,o,r,1),d("x","z","y",1,1,e,n,t,i,o,2),d("x","z","y",1,-1,e,n,-t,i,o,3),d("x","y","z",1,-1,e,t,n,i,r,4),d("x","y","z",-1,-1,e,t,-n,i,r,5),this.setIndex(c),this.setAttribute("position",new ee(l,3)),this.setAttribute("normal",new ee(u,3)),this.setAttribute("uv",new ee(h,2));function d(m,v,g,_,y,M,x,b,w,S,T){let A=M/w,E=x/S,P=M/2,R=x/2,C=b/2,U=w+1,D=S+1,L=0,z=0,N=new I;for(let O=0;O<D;O++){let F=O*E-R;for(let k=0;k<U;k++){let V=k*A-P;N[m]=V*_,N[v]=F*y,N[g]=C,l.push(N.x,N.y,N.z),N[m]=0,N[v]=0,N[g]=b>0?1:-1,u.push(N.x,N.y,N.z),h.push(k/w),h.push(1-O/S),L+=1}}for(let O=0;O<S;O++)for(let F=0;F<w;F++){let k=p+F+U*O,V=p+F+U*(O+1),j=p+(F+1)+U*(O+1),Q=p+(F+1)+U*O;c.push(k,V,Q),c.push(V,j,Q),z+=6}a.addGroup(f,z,T),f+=z,p+=L}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function wa(s){let e={};for(let t in s){e[t]={};for(let n in s[t]){let i=s[t][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone():Array.isArray(i)?e[t][n]=i.slice():e[t][n]=i}}return e}function at(s){let e={};for(let t=0;t<s.length;t++){let n=wa(s[t]);for(let i in n)e[i]=n[i]}return e}var $e=class extends Ut{constructor(){super(),this.isGroup=!0,this.type="Group"}};var un=class s extends Ve{constructor(e=1,t=1,n=1,i=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:i,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};let l=this;i=Math.floor(i),r=Math.floor(r);let u=[],h=[],p=[],f=[],d=0,m=[],v=n/2,g=0;_(),o===!1&&(e>0&&y(!0),t>0&&y(!1)),this.setIndex(u),this.setAttribute("position",new ee(h,3)),this.setAttribute("normal",new ee(p,3)),this.setAttribute("uv",new ee(f,2));function _(){let M=new I,x=new I,b=0,w=(t-e)/n;for(let S=0;S<=r;S++){let T=[],A=S/r,E=A*(t-e)+e;for(let P=0;P<=i;P++){let R=P/i,C=R*c+a,U=Math.sin(C),D=Math.cos(C);x.x=E*U,x.y=-A*n+v,x.z=E*D,h.push(x.x,x.y,x.z),M.set(U,w,D).normalize(),p.push(M.x,M.y,M.z),f.push(R,1-A),T.push(d++)}m.push(T)}for(let S=0;S<i;S++)for(let T=0;T<r;T++){let A=m[T][S],E=m[T+1][S],P=m[T+1][S+1],R=m[T][S+1];(e>0||T!==0)&&(u.push(A,E,R),b+=3),(t>0||T!==r-1)&&(u.push(E,P,R),b+=3)}l.addGroup(g,b,0),g+=b}function y(M){let x=d,b=new Y,w=new I,S=0,T=M===!0?e:t,A=M===!0?1:-1;for(let P=1;P<=i;P++)h.push(0,v*A,0),p.push(0,A,0),f.push(.5,.5),d++;let E=d;for(let P=0;P<=i;P++){let C=P/i*c+a,U=Math.cos(C),D=Math.sin(C);w.x=T*D,w.y=v*A,w.z=T*U,h.push(w.x,w.y,w.z),p.push(0,A,0),b.x=U*.5+.5,b.y=D*.5*A+.5,f.push(b.x,b.y),d++}for(let P=0;P<i;P++){let R=x+P,C=E+P;M===!0?u.push(C,C+1,R):u.push(C+1,C,R),S+=3}l.addGroup(g,S,M===!0?1:2),g+=S}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var dt=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,i=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),r+=n.distanceTo(i),t.push(r),i=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),i=0,r=n.length,o;t?o=t:o=e*n[r-1];let a=0,c=r-1,l;for(;a<=c;)if(i=Math.floor(a+(c-a)/2),l=n[i]-o,l<0)a=i+1;else if(l>0)c=i-1;else{c=i;break}if(i=c,n[i]===o)return i/(r-1);let u=n[i],p=n[i+1]-u,f=(o-u)/p;return(i+f)/(r-1)}getTangent(e,t){let i=e-1e-4,r=e+1e-4;i<0&&(i=0),r>1&&(r=1);let o=this.getPoint(i),a=this.getPoint(r),c=t||(o.isVector2?new Y:new I);return c.copy(a).sub(o).normalize(),c}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new I,i=[],r=[],o=[],a=new I,c=new ft;for(let f=0;f<=e;f++){let d=f/e;i[f]=this.getTangentAt(d,new I)}r[0]=new I,o[0]=new I;let l=Number.MAX_VALUE,u=Math.abs(i[0].x),h=Math.abs(i[0].y),p=Math.abs(i[0].z);u<=l&&(l=u,n.set(1,0,0)),h<=l&&(l=h,n.set(0,1,0)),p<=l&&n.set(0,0,1),a.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],a),o[0].crossVectors(i[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(i[f-1],i[f]),a.length()>Number.EPSILON){a.normalize();let d=Math.acos(de(i[f-1].dot(i[f]),-1,1));r[f].applyMatrix4(c.makeRotationAxis(a,d))}o[f].crossVectors(i[f],r[f])}if(t===!0){let f=Math.acos(de(r[0].dot(r[e]),-1,1));f/=e,i[0].dot(a.crossVectors(r[0],r[e]))>0&&(f=-f);for(let d=1;d<=e;d++)r[d].applyMatrix4(c.makeRotationAxis(i[d],f*d)),o[d].crossVectors(i[d],r[d])}return{tangents:i,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},ni=class extends dt{constructor(e=0,t=0,n=1,i=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(e,t=new Y){let n=t,i=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(o?r=0:r=i),this.aClockwise===!0&&!o&&(r===i?r=-i:r=r-i);let a=this.aStartAngle+e*r,c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let u=Math.cos(this.aRotation),h=Math.sin(this.aRotation),p=c-this.aX,f=l-this.aY;c=p*u-f*h+this.aX,l=p*h+f*u+this.aY}return n.set(c,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Ir=class extends ni{constructor(e,t,n,i,r,o){super(e,t,n,n,i,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function co(){let s=0,e=0,t=0,n=0;function i(r,o,a,c){s=r,e=a,t=-3*r+3*o-2*a-c,n=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){i(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,u,h){let p=(o-r)/l-(a-r)/(l+u)+(a-o)/u,f=(a-o)/u-(c-o)/(u+h)+(c-a)/h;p*=u,f*=u,i(o,a,p,f)},calc:function(r){let o=r*r,a=o*r;return s+e*r+t*o+n*a}}}var yr=new I,Es=new co,Cs=new co,Rs=new co,Pr=class extends dt{constructor(e=[],t=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=i}getPoint(e,t=new I){let n=t,i=this.points,r=i.length,o=(r-(this.closed?0:1))*e,a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,u;this.closed||a>0?l=i[(a-1)%r]:(yr.subVectors(i[0],i[1]).add(i[0]),l=yr);let h=i[a%r],p=i[(a+1)%r];if(this.closed||a+2<r?u=i[(a+2)%r]:(yr.subVectors(i[r-1],i[r-2]).add(i[r-1]),u=yr),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,d=Math.pow(l.distanceToSquared(h),f),m=Math.pow(h.distanceToSquared(p),f),v=Math.pow(p.distanceToSquared(u),f);m<1e-4&&(m=1),d<1e-4&&(d=m),v<1e-4&&(v=m),Es.initNonuniformCatmullRom(l.x,h.x,p.x,u.x,d,m,v),Cs.initNonuniformCatmullRom(l.y,h.y,p.y,u.y,d,m,v),Rs.initNonuniformCatmullRom(l.z,h.z,p.z,u.z,d,m,v)}else this.curveType==="catmullrom"&&(Es.initCatmullRom(l.x,h.x,p.x,u.x,this.tension),Cs.initCatmullRom(l.y,h.y,p.y,u.y,this.tension),Rs.initCatmullRom(l.z,h.z,p.z,u.z,this.tension));return n.set(Es.calc(c),Cs.calc(c),Rs.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new I().fromArray(i))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function ha(s,e,t,n,i){let r=(n-e)*.5,o=(i-t)*.5,a=s*s,c=s*a;return(2*t-2*n+r+o)*c+(-3*t+3*n-2*r-o)*a+r*s+t}function hl(s,e){let t=1-s;return t*t*e}function fl(s,e){return 2*(1-s)*s*e}function dl(s,e){return s*s*e}function wi(s,e,t,n){return hl(s,e)+fl(s,t)+dl(s,n)}function pl(s,e){let t=1-s;return t*t*t*e}function ml(s,e){let t=1-s;return 3*t*t*s*e}function gl(s,e){return 3*(1-s)*s*s*e}function vl(s,e){return s*s*s*e}function Ti(s,e,t,n,i){return pl(s,e)+ml(s,t)+gl(s,n)+vl(s,i)}var Li=class extends dt{constructor(e=new Y,t=new Y,n=new Y,i=new Y){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new Y){let n=t,i=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ti(e,i.x,r.x,o.x,a.x),Ti(e,i.y,r.y,o.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ur=class extends dt{constructor(e=new I,t=new I,n=new I,i=new I){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new I){let n=t,i=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ti(e,i.x,r.x,o.x,a.x),Ti(e,i.y,r.y,o.y,a.y),Ti(e,i.z,r.z,o.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Fi=class extends dt{constructor(e=new Y,t=new Y){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Y){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Y){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Dr=class extends dt{constructor(e=new I,t=new I){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new I){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new I){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ni=class extends dt{constructor(e=new Y,t=new Y,n=new Y){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new Y){let n=t,i=this.v0,r=this.v1,o=this.v2;return n.set(wi(e,i.x,r.x,o.x),wi(e,i.y,r.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Lr=class extends dt{constructor(e=new I,t=new I,n=new I){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new I){let n=t,i=this.v0,r=this.v1,o=this.v2;return n.set(wi(e,i.x,r.x,o.x),wi(e,i.y,r.y,o.y),wi(e,i.z,r.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Bi=class extends dt{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Y){let n=t,i=this.points,r=(i.length-1)*e,o=Math.floor(r),a=r-o,c=i[o===0?o:o-1],l=i[o],u=i[o>i.length-2?i.length-1:o+1],h=i[o>i.length-3?i.length-1:o+2];return n.set(ha(a,c.x,l.x,u.x,h.x),ha(a,c.y,l.y,u.y,h.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new Y().fromArray(i))}return this}},Ws=Object.freeze({__proto__:null,ArcCurve:Ir,CatmullRomCurve3:Pr,CubicBezierCurve:Li,CubicBezierCurve3:Ur,EllipseCurve:ni,LineCurve:Fi,LineCurve3:Dr,QuadraticBezierCurve:Ni,QuadraticBezierCurve3:Lr,SplineCurve:Bi}),Fr=class extends dt{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Ws[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),i=this.getCurveLengths(),r=0;for(;r<i.length;){if(i[r]>=n){let o=i[r]-n,a=this.curves[r],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,i=this.curves.length;n<i;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let i=0,r=this.curves;i<r.length;i++){let o=r[i],a=o.isEllipseCurve?e*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?e*o.points.length:e,c=o.getPoints(a);for(let l=0;l<c.length;l++){let u=c[l];n&&n.equals(u)||(t.push(u),n=u)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let i=e.curves[t];this.curves.push(i.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let i=this.curves[t];e.curves.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let i=e.curves[t];this.curves.push(new Ws[i.type]().fromJSON(i))}return this}},In=class extends Fr{constructor(e){super(),this.type="Path",this.currentPoint=new Y,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new Fi(this.currentPoint.clone(),new Y(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,i){let r=new Ni(this.currentPoint.clone(),new Y(e,t),new Y(n,i));return this.curves.push(r),this.currentPoint.set(n,i),this}bezierCurveTo(e,t,n,i,r,o){let a=new Li(this.currentPoint.clone(),new Y(e,t),new Y(n,i),new Y(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new Bi(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,i,r,o){let a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(e+a,t+c,n,i,r,o),this}absarc(e,t,n,i,r,o){return this.absellipse(e,t,n,n,i,r,o),this}ellipse(e,t,n,i,r,o,a,c){let l=this.currentPoint.x,u=this.currentPoint.y;return this.absellipse(e+l,t+u,n,i,r,o,a,c),this}absellipse(e,t,n,i,r,o,a,c){let l=new ni(e,t,n,i,r,o,a,c);if(this.curves.length>0){let h=l.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(l);let u=l.getPoint(1);return this.currentPoint.copy(u),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},Yt=class extends In{constructor(e){super(e),this.uuid=Ln(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,i=this.holes.length;n<i;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let i=e.holes[t];this.holes.push(i.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let i=this.holes[t];e.holes.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let i=e.holes[t];this.holes.push(new In().fromJSON(i))}return this}};function xl(s,e,t=2){let n=e&&e.length,i=n?e[0]*t:s.length,r=Ta(s,0,i,t,!0),o=[];if(!r||r.next===r.prev)return o;let a,c,l;if(n&&(r=Sl(s,e,r,t)),s.length>80*t){a=1/0,c=1/0;let u=-1/0,h=-1/0;for(let p=t;p<i;p+=t){let f=s[p],d=s[p+1];f<a&&(a=f),d<c&&(c=d),f>u&&(u=f),d>h&&(h=d)}l=Math.max(u-a,h-c),l=l!==0?32767/l:0}return Oi(r,o,t,a,c,l,0),o}function Ta(s,e,t,n,i){let r;if(i===Ll(s,e,t,n)>0)for(let o=e;o<t;o+=n)r=fa(o/n|0,s[o],s[o+1],r);else for(let o=t-n;o>=e;o-=n)r=fa(o/n|0,s[o],s[o+1],r);return r&&ii(r,r.next)&&(zi(r),r=r.next),r}function Pn(s,e){if(!s)return s;e||(e=s);let t=s,n;do if(n=!1,!t.steiner&&(ii(t,t.next)||ze(t.prev,t,t.next)===0)){if(zi(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function Oi(s,e,t,n,i,r,o){if(!s)return;!o&&r&&Cl(s,n,i,r);let a=s;for(;s.prev!==s.next;){let c=s.prev,l=s.next;if(r?_l(s,n,i,r):yl(s)){e.push(c.i,s.i,l.i),zi(s),s=l.next,a=l.next;continue}if(s=l,s===a){o?o===1?(s=bl(Pn(s),e),Oi(s,e,t,n,i,r,2)):o===2&&Ml(s,e,t,n,i,r):Oi(Pn(s),e,t,n,i,r,1);break}}}function yl(s){let e=s.prev,t=s,n=s.next;if(ze(e,t,n)>=0)return!1;let i=e.x,r=t.x,o=n.x,a=e.y,c=t.y,l=n.y,u=Math.min(i,r,o),h=Math.min(a,c,l),p=Math.max(i,r,o),f=Math.max(a,c,l),d=n.next;for(;d!==e;){if(d.x>=u&&d.x<=p&&d.y>=h&&d.y<=f&&Mi(i,a,r,c,o,l,d.x,d.y)&&ze(d.prev,d,d.next)>=0)return!1;d=d.next}return!0}function _l(s,e,t,n){let i=s.prev,r=s,o=s.next;if(ze(i,r,o)>=0)return!1;let a=i.x,c=r.x,l=o.x,u=i.y,h=r.y,p=o.y,f=Math.min(a,c,l),d=Math.min(u,h,p),m=Math.max(a,c,l),v=Math.max(u,h,p),g=Xs(f,d,e,t,n),_=Xs(m,v,e,t,n),y=s.prevZ,M=s.nextZ;for(;y&&y.z>=g&&M&&M.z<=_;){if(y.x>=f&&y.x<=m&&y.y>=d&&y.y<=v&&y!==i&&y!==o&&Mi(a,u,c,h,l,p,y.x,y.y)&&ze(y.prev,y,y.next)>=0||(y=y.prevZ,M.x>=f&&M.x<=m&&M.y>=d&&M.y<=v&&M!==i&&M!==o&&Mi(a,u,c,h,l,p,M.x,M.y)&&ze(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;y&&y.z>=g;){if(y.x>=f&&y.x<=m&&y.y>=d&&y.y<=v&&y!==i&&y!==o&&Mi(a,u,c,h,l,p,y.x,y.y)&&ze(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;M&&M.z<=_;){if(M.x>=f&&M.x<=m&&M.y>=d&&M.y<=v&&M!==i&&M!==o&&Mi(a,u,c,h,l,p,M.x,M.y)&&ze(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function bl(s,e){let t=s;do{let n=t.prev,i=t.next.next;!ii(n,i)&&Ea(n,t,t.next,i)&&ki(n,i)&&ki(i,n)&&(e.push(n.i,t.i,i.i),zi(t),zi(t.next),t=s=i),t=t.next}while(t!==s);return Pn(t)}function Ml(s,e,t,n,i,r){let o=s;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&Pl(o,a)){let c=Ca(o,a);o=Pn(o,o.next),c=Pn(c,c.next),Oi(o,e,t,n,i,r,0),Oi(c,e,t,n,i,r,0);return}a=a.next}o=o.next}while(o!==s)}function Sl(s,e,t,n){let i=[];for(let r=0,o=e.length;r<o;r++){let a=e[r]*n,c=r<o-1?e[r+1]*n:s.length,l=Ta(s,a,c,n,!1);l===l.next&&(l.steiner=!0),i.push(Il(l))}i.sort(wl);for(let r=0;r<i.length;r++)t=Tl(i[r],t);return t}function wl(s,e){let t=s.x-e.x;if(t===0&&(t=s.y-e.y,t===0)){let n=(s.next.y-s.y)/(s.next.x-s.x),i=(e.next.y-e.y)/(e.next.x-e.x);t=n-i}return t}function Tl(s,e){let t=Al(s,e);if(!t)return e;let n=Ca(t,s);return Pn(n,n.next),Pn(t,t.next)}function Al(s,e){let t=e,n=s.x,i=s.y,r=-1/0,o;if(ii(s,t))return t;do{if(ii(s,t.next))return t.next;if(i<=t.y&&i>=t.next.y&&t.next.y!==t.y){let h=t.x+(i-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(h<=n&&h>r&&(r=h,o=t.x<t.next.x?t:t.next,h===n))return o}t=t.next}while(t!==e);if(!o)return null;let a=o,c=o.x,l=o.y,u=1/0;t=o;do{if(n>=t.x&&t.x>=c&&n!==t.x&&Aa(i<l?n:r,i,c,l,i<l?r:n,i,t.x,t.y)){let h=Math.abs(i-t.y)/(n-t.x);ki(t,s)&&(h<u||h===u&&(t.x>o.x||t.x===o.x&&El(o,t)))&&(o=t,u=h)}t=t.next}while(t!==a);return o}function El(s,e){return ze(s.prev,s,e.prev)<0&&ze(e.next,s,s.next)<0}function Cl(s,e,t,n){let i=s;do i.z===0&&(i.z=Xs(i.x,i.y,e,t,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,Rl(i)}function Rl(s){let e,t=1;do{let n=s,i;s=null;let r=null;for(e=0;n;){e++;let o=n,a=0;for(let l=0;l<t&&(a++,o=o.nextZ,!!o);l++);let c=t;for(;a>0||c>0&&o;)a!==0&&(c===0||!o||n.z<=o.z)?(i=n,n=n.nextZ,a--):(i=o,o=o.nextZ,c--),r?r.nextZ=i:s=i,i.prevZ=r,r=i;n=o}r.nextZ=null,t*=2}while(e>1);return s}function Xs(s,e,t,n,i){return s=(s-t)*i|0,e=(e-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,s|e<<1}function Il(s){let e=s,t=s;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==s);return t}function Aa(s,e,t,n,i,r,o,a){return(i-o)*(e-a)>=(s-o)*(r-a)&&(s-o)*(n-a)>=(t-o)*(e-a)&&(t-o)*(r-a)>=(i-o)*(n-a)}function Mi(s,e,t,n,i,r,o,a){return!(s===o&&e===a)&&Aa(s,e,t,n,i,r,o,a)}function Pl(s,e){return s.next.i!==e.i&&s.prev.i!==e.i&&!Ul(s,e)&&(ki(s,e)&&ki(e,s)&&Dl(s,e)&&(ze(s.prev,s,e.prev)||ze(s,e.prev,e))||ii(s,e)&&ze(s.prev,s,s.next)>0&&ze(e.prev,e,e.next)>0)}function ze(s,e,t){return(e.y-s.y)*(t.x-e.x)-(e.x-s.x)*(t.y-e.y)}function ii(s,e){return s.x===e.x&&s.y===e.y}function Ea(s,e,t,n){let i=br(ze(s,e,t)),r=br(ze(s,e,n)),o=br(ze(t,n,s)),a=br(ze(t,n,e));return!!(i!==r&&o!==a||i===0&&_r(s,t,e)||r===0&&_r(s,n,e)||o===0&&_r(t,s,n)||a===0&&_r(t,e,n))}function _r(s,e,t){return e.x<=Math.max(s.x,t.x)&&e.x>=Math.min(s.x,t.x)&&e.y<=Math.max(s.y,t.y)&&e.y>=Math.min(s.y,t.y)}function br(s){return s>0?1:s<0?-1:0}function Ul(s,e){let t=s;do{if(t.i!==s.i&&t.next.i!==s.i&&t.i!==e.i&&t.next.i!==e.i&&Ea(t,t.next,s,e))return!0;t=t.next}while(t!==s);return!1}function ki(s,e){return ze(s.prev,s,s.next)<0?ze(s,e,s.next)>=0&&ze(s,s.prev,e)>=0:ze(s,e,s.prev)<0||ze(s,s.next,e)<0}function Dl(s,e){let t=s,n=!1,i=(s.x+e.x)/2,r=(s.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&i<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==s);return n}function Ca(s,e){let t=qs(s.i,s.x,s.y),n=qs(e.i,e.x,e.y),i=s.next,r=e.prev;return s.next=e,e.prev=s,t.next=i,i.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function fa(s,e,t,n){let i=qs(s,e,t);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function zi(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function qs(s,e,t){return{i:s,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Ll(s,e,t,n){let i=0;for(let r=e,o=t-n;r<t;r+=n)i+=(s[o]-s[r])*(s[r+1]+s[o+1]),o=r;return i}var Ys=class{static triangulate(e,t,n=2){return xl(e,t,n)}},Tn=class s{static area(e){let t=e.length,n=0;for(let i=t-1,r=0;r<t;i=r++)n+=e[i].x*e[r].y-e[r].x*e[i].y;return n*.5}static isClockWise(e){return s.area(e)<0}static triangulateShape(e,t){let n=[],i=[],r=[];da(e),pa(n,e);let o=e.length;t.forEach(da);for(let c=0;c<t.length;c++)i.push(o),o+=t[c].length,pa(n,t[c]);let a=Ys.triangulate(n,i);for(let c=0;c<a.length;c+=3)r.push(a.slice(c,c+3));return r}};function da(s){let e=s.length;e>2&&s[e-1].equals(s[0])&&s.pop()}function pa(s,e){for(let t=0;t<e.length;t++)s.push(e[t].x),s.push(e[t].y)}var Zt=class s extends Ve{constructor(e=new Yt([new Y(.5,.5),new Y(-.5,.5),new Y(-.5,-.5),new Y(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,i=[],r=[];for(let a=0,c=e.length;a<c;a++){let l=e[a];o(l)}this.setAttribute("position",new ee(i,3)),this.setAttribute("uv",new ee(r,2)),this.computeVertexNormals();function o(a){let c=[],l=t.curveSegments!==void 0?t.curveSegments:12,u=t.steps!==void 0?t.steps:1,h=t.depth!==void 0?t.depth:1,p=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,d=t.bevelSize!==void 0?t.bevelSize:f-.1,m=t.bevelOffset!==void 0?t.bevelOffset:0,v=t.bevelSegments!==void 0?t.bevelSegments:3,g=t.extrudePath,_=t.UVGenerator!==void 0?t.UVGenerator:Fl,y,M=!1,x,b,w,S;g&&(y=g.getSpacedPoints(u),M=!0,p=!1,x=g.computeFrenetFrames(u,!1),b=new I,w=new I,S=new I),p||(v=0,f=0,d=0,m=0);let T=a.extractPoints(l),A=T.shape,E=T.holes;if(!Tn.isClockWise(A)){A=A.reverse();for(let B=0,H=E.length;B<H;B++){let W=E[B];Tn.isClockWise(W)&&(E[B]=W.reverse())}}function R(B){let W=10000000000000001e-36,K=B[0];for(let J=1;J<=B.length;J++){let oe=J%B.length,ie=B[oe],xe=ie.x-K.x,te=ie.y-K.y,ve=xe*xe+te*te,ye=Math.max(Math.abs(ie.x),Math.abs(ie.y),Math.abs(K.x),Math.abs(K.y)),Ne=W*ye*ye;if(ve<=Ne){B.splice(oe,1),J--;continue}K=ie}}R(A),E.forEach(R);let C=E.length,U=A;for(let B=0;B<C;B++){let H=E[B];A=A.concat(H)}function D(B,H,W){return H||console.error("THREE.ExtrudeGeometry: vec does not exist"),B.clone().addScaledVector(H,W)}let L=A.length;function z(B,H,W){let K,J,oe,ie=B.x-H.x,xe=B.y-H.y,te=W.x-B.x,ve=W.y-B.y,ye=ie*ie+xe*xe,Ne=ie*ve-xe*te;if(Math.abs(Ne)>Number.EPSILON){let Xe=Math.sqrt(ye),Ie=Math.sqrt(te*te+ve*ve),ae=H.x-xe/Xe,we=H.y+ie/Xe,Te=W.x-ve/Ie,Ee=W.y+te/Ie,qe=((Te-ae)*ve-(Ee-we)*te)/(ie*ve-xe*te);K=ae+ie*qe-B.x,J=we+xe*qe-B.y;let he=K*K+J*J;if(he<=2)return new Y(K,J);oe=Math.sqrt(he/2)}else{let Xe=!1;ie>Number.EPSILON?te>Number.EPSILON&&(Xe=!0):ie<-Number.EPSILON?te<-Number.EPSILON&&(Xe=!0):Math.sign(xe)===Math.sign(ve)&&(Xe=!0),Xe?(K=-xe,J=ie,oe=Math.sqrt(ye)):(K=ie,J=xe,oe=Math.sqrt(ye/2))}return new Y(K/oe,J/oe)}let N=[];for(let B=0,H=U.length,W=H-1,K=B+1;B<H;B++,W++,K++)W===H&&(W=0),K===H&&(K=0),N[B]=z(U[B],U[W],U[K]);let O=[],F,k=N.concat();for(let B=0,H=C;B<H;B++){let W=E[B];F=[];for(let K=0,J=W.length,oe=J-1,ie=K+1;K<J;K++,oe++,ie++)oe===J&&(oe=0),ie===J&&(ie=0),F[K]=z(W[K],W[oe],W[ie]);O.push(F),k=k.concat(F)}let V;if(v===0)V=Tn.triangulateShape(U,E);else{let B=[],H=[];for(let W=0;W<v;W++){let K=W/v,J=f*Math.cos(K*Math.PI/2),oe=d*Math.sin(K*Math.PI/2)+m;for(let ie=0,xe=U.length;ie<xe;ie++){let te=D(U[ie],N[ie],oe);re(te.x,te.y,-J),K===0&&B.push(te)}for(let ie=0,xe=C;ie<xe;ie++){let te=E[ie];F=O[ie];let ve=[];for(let ye=0,Ne=te.length;ye<Ne;ye++){let Xe=D(te[ye],F[ye],oe);re(Xe.x,Xe.y,-J),K===0&&ve.push(Xe)}K===0&&H.push(ve)}}V=Tn.triangulateShape(B,H)}let j=V.length,Q=d+m;for(let B=0;B<L;B++){let H=p?D(A[B],k[B],Q):A[B];M?(w.copy(x.normals[0]).multiplyScalar(H.x),b.copy(x.binormals[0]).multiplyScalar(H.y),S.copy(y[0]).add(w).add(b),re(S.x,S.y,S.z)):re(H.x,H.y,0)}for(let B=1;B<=u;B++)for(let H=0;H<L;H++){let W=p?D(A[H],k[H],Q):A[H];M?(w.copy(x.normals[B]).multiplyScalar(W.x),b.copy(x.binormals[B]).multiplyScalar(W.y),S.copy(y[B]).add(w).add(b),re(S.x,S.y,S.z)):re(W.x,W.y,h/u*B)}for(let B=v-1;B>=0;B--){let H=B/v,W=f*Math.cos(H*Math.PI/2),K=d*Math.sin(H*Math.PI/2)+m;for(let J=0,oe=U.length;J<oe;J++){let ie=D(U[J],N[J],K);re(ie.x,ie.y,h+W)}for(let J=0,oe=E.length;J<oe;J++){let ie=E[J];F=O[J];for(let xe=0,te=ie.length;xe<te;xe++){let ve=D(ie[xe],F[xe],K);M?re(ve.x,ve.y+y[u-1].y,y[u-1].x+W):re(ve.x,ve.y,h+W)}}}ce(),ne();function ce(){let B=i.length/3;if(p){let H=0,W=L*H;for(let K=0;K<j;K++){let J=V[K];Fe(J[2]+W,J[1]+W,J[0]+W)}H=u+v*2,W=L*H;for(let K=0;K<j;K++){let J=V[K];Fe(J[0]+W,J[1]+W,J[2]+W)}}else{for(let H=0;H<j;H++){let W=V[H];Fe(W[2],W[1],W[0])}for(let H=0;H<j;H++){let W=V[H];Fe(W[0]+L*u,W[1]+L*u,W[2]+L*u)}}n.addGroup(B,i.length/3-B,0)}function ne(){let B=i.length/3,H=0;se(U,H),H+=U.length;for(let W=0,K=E.length;W<K;W++){let J=E[W];se(J,H),H+=J.length}n.addGroup(B,i.length/3-B,1)}function se(B,H){let W=B.length;for(;--W>=0;){let K=W,J=W-1;J<0&&(J=B.length-1);for(let oe=0,ie=u+v*2;oe<ie;oe++){let xe=L*oe,te=L*(oe+1),ve=H+K+xe,ye=H+J+xe,Ne=H+J+te,Xe=H+K+te;Ge(ve,ye,Ne,Xe)}}}function re(B,H,W){c.push(B),c.push(H),c.push(W)}function Fe(B,H,W){be(B),be(H),be(W);let K=i.length/3,J=_.generateTopUV(n,i,K-3,K-2,K-1);Le(J[0]),Le(J[1]),Le(J[2])}function Ge(B,H,W,K){be(B),be(H),be(K),be(H),be(W),be(K);let J=i.length/3,oe=_.generateSideWallUV(n,i,J-6,J-3,J-2,J-1);Le(oe[0]),Le(oe[1]),Le(oe[3]),Le(oe[1]),Le(oe[2]),Le(oe[3])}function be(B){i.push(c[B*3+0]),i.push(c[B*3+1]),i.push(c[B*3+2])}function Le(B){r.push(B.x),r.push(B.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return Nl(t,n,e)}static fromJSON(e,t){let n=[];for(let r=0,o=e.shapes.length;r<o;r++){let a=t[e.shapes[r]];n.push(a)}let i=e.options.extrudePath;return i!==void 0&&(e.options.extrudePath=new Ws[i.type]().fromJSON(i)),new s(n,e.options)}},Fl={generateTopUV:function(s,e,t,n,i){let r=e[t*3],o=e[t*3+1],a=e[n*3],c=e[n*3+1],l=e[i*3],u=e[i*3+1];return[new Y(r,o),new Y(a,c),new Y(l,u)]},generateSideWallUV:function(s,e,t,n,i,r){let o=e[t*3],a=e[t*3+1],c=e[t*3+2],l=e[n*3],u=e[n*3+1],h=e[n*3+2],p=e[i*3],f=e[i*3+1],d=e[i*3+2],m=e[r*3],v=e[r*3+1],g=e[r*3+2];return Math.abs(a-u)<Math.abs(o-l)?[new Y(o,1-c),new Y(l,1-h),new Y(p,1-d),new Y(m,1-g)]:[new Y(a,1-c),new Y(u,1-h),new Y(f,1-d),new Y(v,1-g)]}};function Nl(s,e,t){if(t.shapes=[],Array.isArray(s))for(let n=0,i=s.length;n<i;n++){let r=s[n];t.shapes.push(r.uuid)}else t.shapes.push(s.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var $t=class s extends Ve{constructor(e=[new Y(0,-.5),new Y(.5,0),new Y(0,.5)],t=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:i},t=Math.floor(t),i=de(i,0,Math.PI*2);let r=[],o=[],a=[],c=[],l=[],u=1/t,h=new I,p=new Y,f=new I,d=new I,m=new I,v=0,g=0;for(let _=0;_<=e.length-1;_++)switch(_){case 0:v=e[_+1].x-e[_].x,g=e[_+1].y-e[_].y,f.x=g*1,f.y=-v,f.z=g*0,m.copy(f),f.normalize(),c.push(f.x,f.y,f.z);break;case e.length-1:c.push(m.x,m.y,m.z);break;default:v=e[_+1].x-e[_].x,g=e[_+1].y-e[_].y,f.x=g*1,f.y=-v,f.z=g*0,d.copy(f),f.x+=m.x,f.y+=m.y,f.z+=m.z,f.normalize(),c.push(f.x,f.y,f.z),m.copy(d)}for(let _=0;_<=t;_++){let y=n+_*u*i,M=Math.sin(y),x=Math.cos(y);for(let b=0;b<=e.length-1;b++){h.x=e[b].x*M,h.y=e[b].y,h.z=e[b].x*x,o.push(h.x,h.y,h.z),p.x=_/t,p.y=b/(e.length-1),a.push(p.x,p.y);let w=c[3*b+0]*M,S=c[3*b+1],T=c[3*b+0]*x;l.push(w,S,T)}}for(let _=0;_<t;_++)for(let y=0;y<e.length-1;y++){let M=y+_*e.length,x=M,b=M+e.length,w=M+e.length+1,S=M+1;r.push(x,b,S),r.push(w,S,b)}this.setIndex(r),this.setAttribute("position",new ee(o,3)),this.setAttribute("uv",new ee(a,2)),this.setAttribute("normal",new ee(l,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.points,e.segments,e.phiStart,e.phiLength)}};var hn=class s extends Ve{constructor(e=1,t=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};let r=e/2,o=t/2,a=Math.floor(n),c=Math.floor(i),l=a+1,u=c+1,h=e/a,p=t/c,f=[],d=[],m=[],v=[];for(let g=0;g<u;g++){let _=g*p-o;for(let y=0;y<l;y++){let M=y*h-r;d.push(M,-_,0),m.push(0,0,1),v.push(y/a),v.push(1-g/c)}}for(let g=0;g<c;g++)for(let _=0;_<a;_++){let y=_+l*g,M=_+l*(g+1),x=_+1+l*(g+1),b=_+1+l*g;f.push(y,M,b),f.push(M,x,b)}this.setIndex(f),this.setAttribute("position",new ee(d,3)),this.setAttribute("normal",new ee(m,3)),this.setAttribute("uv",new ee(v,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.width,e.height,e.widthSegments,e.heightSegments)}};var ri=class s extends Ve{constructor(e=1,t=32,n=16,i=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:i,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(o+a,Math.PI),l=0,u=[],h=new I,p=new I,f=[],d=[],m=[],v=[];for(let g=0;g<=n;g++){let _=[],y=g/n,M=0;g===0&&o===0?M=.5/t:g===n&&c===Math.PI&&(M=-.5/t);for(let x=0;x<=t;x++){let b=x/t;h.x=-e*Math.cos(i+b*r)*Math.sin(o+y*a),h.y=e*Math.cos(o+y*a),h.z=e*Math.sin(i+b*r)*Math.sin(o+y*a),d.push(h.x,h.y,h.z),p.copy(h).normalize(),m.push(p.x,p.y,p.z),v.push(b+M,1-y),_.push(l++)}u.push(_)}for(let g=0;g<n;g++)for(let _=0;_<t;_++){let y=u[g][_+1],M=u[g][_],x=u[g+1][_],b=u[g+1][_+1];(g!==0||o>0)&&f.push(y,M,b),(g!==n-1||c<Math.PI)&&f.push(M,x,b)}this.setIndex(f),this.setAttribute("position",new ee(d,3)),this.setAttribute("normal",new ee(m,3)),this.setAttribute("uv",new ee(v,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Vi=class s extends Ve{constructor(e=1,t=.4,n=12,i=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:i,arc:r},n=Math.floor(n),i=Math.floor(i);let o=[],a=[],c=[],l=[],u=new I,h=new I,p=new I;for(let f=0;f<=n;f++)for(let d=0;d<=i;d++){let m=d/i*r,v=f/n*Math.PI*2;h.x=(e+t*Math.cos(v))*Math.cos(m),h.y=(e+t*Math.cos(v))*Math.sin(m),h.z=t*Math.sin(v),a.push(h.x,h.y,h.z),u.x=e*Math.cos(m),u.y=e*Math.sin(m),p.subVectors(h,u).normalize(),c.push(p.x,p.y,p.z),l.push(d/i),l.push(f/n)}for(let f=1;f<=n;f++)for(let d=1;d<=i;d++){let m=(i+1)*f+d-1,v=(i+1)*(f-1)+d-1,g=(i+1)*(f-1)+d,_=(i+1)*f+d;o.push(m,v,_),o.push(v,g,_)}this.setIndex(o),this.setAttribute("position",new ee(a,3)),this.setAttribute("normal",new ee(c,3)),this.setAttribute("uv",new ee(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var fn=class extends Pi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ce(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ce(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=_a,this.normalScale=new Y(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Rn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};function Mr(s,e){return!s||s.constructor===e?s:typeof e.BYTES_PER_ELEMENT=="number"?new e(s):Array.prototype.slice.call(s)}function Bl(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}var Un=class{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,i=t[n],r=t[n-1];n:{e:{let o;t:{i:if(!(e<i)){for(let a=n+2;;){if(i===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=i,i=t[++n],e<i)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(i=r,r=t[--n-1],e>=r)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(i=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=e*i;for(let o=0;o!==i;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Nr=class extends Un{constructor(e,t,n,i){super(e,t,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ls,endingEnd:Ls}}intervalChanged_(e,t,n){let i=this.parameterPositions,r=e-2,o=e+1,a=i[r],c=i[o];if(a===void 0)switch(this.getSettings_().endingStart){case Fs:r=e,a=2*t-n;break;case Ns:r=i.length-2,a=t+i[r]-i[r+1];break;default:r=e,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Fs:o=e,c=2*n-t;break;case Ns:o=1,c=n+i[1]-i[0];break;default:o=e-1,c=t}let l=(n-t)*.5,u=this.valueSize;this._weightPrev=l/(t-a),this._weightNext=l/(c-n),this._offsetPrev=r*u,this._offsetNext=o*u}interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,u=this._offsetPrev,h=this._offsetNext,p=this._weightPrev,f=this._weightNext,d=(n-t)/(i-t),m=d*d,v=m*d,g=-p*v+2*p*m-p*d,_=(1+p)*v+(-1.5-2*p)*m+(-.5+p)*d+1,y=(-1-f)*v+(1.5+f)*m+.5*d,M=f*v-f*m;for(let x=0;x!==a;++x)r[x]=g*o[u+x]+_*o[l+x]+y*o[c+x]+M*o[h+x];return r}},Br=class extends Un{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,u=(n-t)/(i-t),h=1-u;for(let p=0;p!==a;++p)r[p]=o[l+p]*h+o[c+p]*u;return r}},Or=class extends Un{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}},pt=class{constructor(e,t,n,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Mr(t,this.TimeBufferType),this.values=Mr(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Mr(e.times,Array),values:Mr(e.values,Array)};let i=e.getInterpolation();i!==e.DefaultInterpolation&&(n.interpolation=i)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Or(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Br(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Nr(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Ci:t=this.InterpolantFactoryMethodDiscrete;break;case Tr:t=this.InterpolantFactoryMethodLinear;break;case Sr:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ci;case this.InterpolantFactoryMethodLinear:return Tr;case this.InterpolantFactoryMethodSmooth:return Sr}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e}return this}trim(e,t){let n=this.times,i=n.length,r=0,o=i-1;for(;r!==i&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==i){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,i=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),e=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,o),e=!1;break}o=c}if(i!==void 0&&Bl(i))for(let a=0,c=i.length;a!==c;++a){let l=i[a];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===Sr,r=e.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=e[a],u=e[a+1];if(l!==u&&(a!==1||l!==e[0]))if(i)c=!0;else{let h=a*n,p=h-n,f=h+n;for(let d=0;d!==n;++d){let m=t[h+d];if(m!==t[p+d]||m!==t[f+d]){c=!0;break}}}if(c){if(a!==o){e[o]=e[a];let h=a*n,p=o*n;for(let f=0;f!==n;++f)t[p+f]=t[h+f]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)t[c+l]=t[a+l];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,i=new n(this.name,e,t);return i.createInterpolant=this.createInterpolant,i}};pt.prototype.ValueTypeName="";pt.prototype.TimeBufferType=Float32Array;pt.prototype.ValueBufferType=Float32Array;pt.prototype.DefaultInterpolation=Tr;var dn=class extends pt{constructor(e,t,n){super(e,t,n)}};dn.prototype.ValueTypeName="bool";dn.prototype.ValueBufferType=Array;dn.prototype.DefaultInterpolation=Ci;dn.prototype.InterpolantFactoryMethodLinear=void 0;dn.prototype.InterpolantFactoryMethodSmooth=void 0;var kr=class extends pt{constructor(e,t,n,i){super(e,t,n,i)}};kr.prototype.ValueTypeName="color";var zr=class extends pt{constructor(e,t,n,i){super(e,t,n,i)}};zr.prototype.ValueTypeName="number";var Vr=class extends Un{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-t)/(i-t),l=e*a;for(let u=l+a;l!==u;l+=4)qt.slerpFlat(r,0,o,l-a,o,l,c);return r}},Gi=class extends pt{constructor(e,t,n,i){super(e,t,n,i)}InterpolantFactoryMethodLinear(e){return new Vr(this.times,this.values,this.getValueSize(),e)}};Gi.prototype.ValueTypeName="quaternion";Gi.prototype.InterpolantFactoryMethodSmooth=void 0;var pn=class extends pt{constructor(e,t,n){super(e,t,n)}};pn.prototype.ValueTypeName="string";pn.prototype.ValueBufferType=Array;pn.prototype.DefaultInterpolation=Ci;pn.prototype.InterpolantFactoryMethodLinear=void 0;pn.prototype.InterpolantFactoryMethodSmooth=void 0;var Gr=class extends pt{constructor(e,t,n,i){super(e,t,n,i)}};Gr.prototype.ValueTypeName="vector";var si=class{constructor(e,t,n){let i=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.abortController=new AbortController,this.itemStart=function(u){a++,r===!1&&i.onStart!==void 0&&i.onStart(u,o,a),r=!0},this.itemEnd=function(u){o++,i.onProgress!==void 0&&i.onProgress(u,o,a),o===a&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(u){i.onError!==void 0&&i.onError(u)},this.resolveURL=function(u){return c?c(u):u},this.setURLModifier=function(u){return c=u,this},this.addHandler=function(u,h){return l.push(u,h),this},this.removeHandler=function(u){let h=l.indexOf(u);return h!==-1&&l.splice(h,2),this},this.getHandler=function(u){for(let h=0,p=l.length;h<p;h+=2){let f=l[h],d=l[h+1];if(f.global&&(f.lastIndex=0),f.test(u))return d}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},Ra=new si,Hr=class{constructor(e){this.manager=e!==void 0?e:Ra,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(i,r){n.load(e,i,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};Hr.DEFAULT_MATERIAL_NAME="__DEFAULT";var lo="\\[\\]\\.:\\/",Ol=new RegExp("["+lo+"]","g"),uo="[^"+lo+"]",kl="[^"+lo.replace("\\.","")+"]",zl=/((?:WC+[\/:])*)/.source.replace("WC",uo),Vl=/(WCOD+)?/.source.replace("WCOD",kl),Gl=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",uo),Hl=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",uo),Wl=new RegExp("^"+zl+Vl+Gl+Hl+"$"),Xl=["material","materials","bones","map"],Zs=class{constructor(e,t,n){let i=n||Be.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Be=class s{constructor(e,t,n){this.path=t,this.parsedPath=n||s.parseTrackName(t),this.node=s.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new s.Composite(e,t,n):new s(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Ol,"")}static parseTrackName(e){let t=Wl.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);Xl.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let c=n(a.children);if(c)return c}return null},i=n(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)e[t++]=n[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,i=t.propertyName,r=t.propertyIndex;if(e||(e=s.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===l){l=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let o=e[i];if(o===void 0){let l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+i+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Be.Composite=Zs;Be.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Be.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Be.prototype.GetterByBindingType=[Be.prototype._getValue_direct,Be.prototype._getValue_array,Be.prototype._getValue_arrayElement,Be.prototype._getValue_toArray];Be.prototype.SetterByBindingTypeAndVersioning=[[Be.prototype._setValue_direct,Be.prototype._setValue_direct_setNeedsUpdate,Be.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Be.prototype._setValue_array,Be.prototype._setValue_array_setNeedsUpdate,Be.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Be.prototype._setValue_arrayElement,Be.prototype._setValue_arrayElement_setNeedsUpdate,Be.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Be.prototype._setValue_fromArray,Be.prototype._setValue_fromArray_setNeedsUpdate,Be.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var qd=new Float32Array(1);var ma=new ft,Hi=class{constructor(e,t,n=0,i=1/0){this.ray=new Cn(e,t),this.near=n,this.far=i,this.camera=null,this.layers=new Ii,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return ma.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(ma),this}intersectObject(e,t=!0,n=[]){return $s(e,this,n,t),n.sort(ga),n}intersectObjects(e,t=!0,n=[]){for(let i=0,r=e.length;i<r;i++)$s(e[i],this,n,t);return n.sort(ga),n}};function ga(s,e){return s.distance-e.distance}function $s(s,e,t,n){let i=!0;if(s.layers.test(e.layers)&&s.raycast(e,t)===!1&&(i=!1),i===!0&&n===!0){let r=s.children;for(let o=0,a=r.length;o<a;o++)$s(r[o],e,t,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");var ru=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,su=`#ifdef USE_ALPHAHASH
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
#endif`,ou=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,au=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,cu=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,lu=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,uu=`#ifdef USE_AOMAP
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
#endif`,hu=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,fu=`#ifdef USE_BATCHING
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
#endif`,du=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,pu=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,mu=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,gu=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,vu=`#ifdef USE_IRIDESCENCE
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
#endif`,xu=`#ifdef USE_BUMPMAP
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
#endif`,yu=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,_u=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,bu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Mu=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Su=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,wu=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Tu=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Au=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Eu=`#define PI 3.141592653589793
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
} // validated`,Cu=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Ru=`vec3 transformedNormal = objectNormal;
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
#endif`,Iu=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Pu=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Uu=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Du=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Lu="gl_FragColor = linearToOutputTexel( gl_FragColor );",Fu=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Nu=`#ifdef USE_ENVMAP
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
#endif`,Bu=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Ou=`#ifdef USE_ENVMAP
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
#endif`,ku=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,zu=`#ifdef USE_ENVMAP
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
#endif`,Vu=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Gu=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Hu=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Wu=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Xu=`#ifdef USE_GRADIENTMAP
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
}`,qu=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Yu=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Zu=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,$u=`uniform bool receiveShadow;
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
#endif`,Ju=`#ifdef USE_ENVMAP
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
#endif`,Ku=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,ju=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Qu=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,eh=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,th=`PhysicalMaterial material;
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
#endif`,nh=`struct PhysicalMaterial {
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
}`,ih=`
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
#endif`,rh=`#if defined( RE_IndirectDiffuse )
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
#endif`,sh=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,oh=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,ah=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ch=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,lh=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,uh=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,hh=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,fh=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,dh=`#if defined( USE_POINTS_UV )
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
#endif`,ph=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,mh=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,gh=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,vh=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,xh=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,yh=`#ifdef USE_MORPHTARGETS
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
#endif`,_h=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,bh=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Mh=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Sh=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,wh=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Th=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Ah=`#ifdef USE_NORMALMAP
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
#endif`,Eh=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Ch=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Rh=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Ih=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Ph=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Uh=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Dh=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Lh=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Fh=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Nh=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Bh=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Oh=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,kh=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,zh=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Vh=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Gh=`float getShadowMask() {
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
}`,Hh=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Wh=`#ifdef USE_SKINNING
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
#endif`,Xh=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,qh=`#ifdef USE_SKINNING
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
#endif`,Yh=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Zh=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,$h=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Jh=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Kh=`#ifdef USE_TRANSMISSION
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
#endif`,jh=`#ifdef USE_TRANSMISSION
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
#endif`,Qh=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ef=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,tf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,nf=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,rf=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,sf=`uniform sampler2D t2D;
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
}`,of=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,af=`#ifdef ENVMAP_TYPE_CUBE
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
}`,cf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,lf=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,uf=`#include <common>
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
}`,hf=`#if DEPTH_PACKING == 3200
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
}`,ff=`#define DISTANCE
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
}`,df=`#define DISTANCE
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
}`,pf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,mf=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,gf=`uniform float scale;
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
}`,vf=`uniform vec3 diffuse;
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
}`,xf=`#include <common>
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
}`,yf=`uniform vec3 diffuse;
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
}`,_f=`#define LAMBERT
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
}`,bf=`#define LAMBERT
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
}`,Mf=`#define MATCAP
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
}`,Sf=`#define MATCAP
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
}`,wf=`#define NORMAL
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
}`,Tf=`#define NORMAL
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
}`,Af=`#define PHONG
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
}`,Ef=`#define PHONG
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
}`,Cf=`#define STANDARD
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
}`,Rf=`#define STANDARD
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
}`,If=`#define TOON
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
}`,Pf=`#define TOON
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
}`,Uf=`uniform float size;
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
}`,Df=`uniform vec3 diffuse;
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
}`,Lf=`#include <common>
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
}`,Ff=`uniform vec3 color;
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
}`,Nf=`uniform float rotation;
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
}`,Bf=`uniform vec3 diffuse;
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
}`,ge={alphahash_fragment:ru,alphahash_pars_fragment:su,alphamap_fragment:ou,alphamap_pars_fragment:au,alphatest_fragment:cu,alphatest_pars_fragment:lu,aomap_fragment:uu,aomap_pars_fragment:hu,batching_pars_vertex:fu,batching_vertex:du,begin_vertex:pu,beginnormal_vertex:mu,bsdfs:gu,iridescence_fragment:vu,bumpmap_pars_fragment:xu,clipping_planes_fragment:yu,clipping_planes_pars_fragment:_u,clipping_planes_pars_vertex:bu,clipping_planes_vertex:Mu,color_fragment:Su,color_pars_fragment:wu,color_pars_vertex:Tu,color_vertex:Au,common:Eu,cube_uv_reflection_fragment:Cu,defaultnormal_vertex:Ru,displacementmap_pars_vertex:Iu,displacementmap_vertex:Pu,emissivemap_fragment:Uu,emissivemap_pars_fragment:Du,colorspace_fragment:Lu,colorspace_pars_fragment:Fu,envmap_fragment:Nu,envmap_common_pars_fragment:Bu,envmap_pars_fragment:Ou,envmap_pars_vertex:ku,envmap_physical_pars_fragment:Ju,envmap_vertex:zu,fog_vertex:Vu,fog_pars_vertex:Gu,fog_fragment:Hu,fog_pars_fragment:Wu,gradientmap_pars_fragment:Xu,lightmap_pars_fragment:qu,lights_lambert_fragment:Yu,lights_lambert_pars_fragment:Zu,lights_pars_begin:$u,lights_toon_fragment:Ku,lights_toon_pars_fragment:ju,lights_phong_fragment:Qu,lights_phong_pars_fragment:eh,lights_physical_fragment:th,lights_physical_pars_fragment:nh,lights_fragment_begin:ih,lights_fragment_maps:rh,lights_fragment_end:sh,logdepthbuf_fragment:oh,logdepthbuf_pars_fragment:ah,logdepthbuf_pars_vertex:ch,logdepthbuf_vertex:lh,map_fragment:uh,map_pars_fragment:hh,map_particle_fragment:fh,map_particle_pars_fragment:dh,metalnessmap_fragment:ph,metalnessmap_pars_fragment:mh,morphinstance_vertex:gh,morphcolor_vertex:vh,morphnormal_vertex:xh,morphtarget_pars_vertex:yh,morphtarget_vertex:_h,normal_fragment_begin:bh,normal_fragment_maps:Mh,normal_pars_fragment:Sh,normal_pars_vertex:wh,normal_vertex:Th,normalmap_pars_fragment:Ah,clearcoat_normal_fragment_begin:Eh,clearcoat_normal_fragment_maps:Ch,clearcoat_pars_fragment:Rh,iridescence_pars_fragment:Ih,opaque_fragment:Ph,packing:Uh,premultiplied_alpha_fragment:Dh,project_vertex:Lh,dithering_fragment:Fh,dithering_pars_fragment:Nh,roughnessmap_fragment:Bh,roughnessmap_pars_fragment:Oh,shadowmap_pars_fragment:kh,shadowmap_pars_vertex:zh,shadowmap_vertex:Vh,shadowmask_pars_fragment:Gh,skinbase_vertex:Hh,skinning_pars_vertex:Wh,skinning_vertex:Xh,skinnormal_vertex:qh,specularmap_fragment:Yh,specularmap_pars_fragment:Zh,tonemapping_fragment:$h,tonemapping_pars_fragment:Jh,transmission_fragment:Kh,transmission_pars_fragment:jh,uv_pars_fragment:Qh,uv_pars_vertex:ef,uv_vertex:tf,worldpos_vertex:nf,background_vert:rf,background_frag:sf,backgroundCube_vert:of,backgroundCube_frag:af,cube_vert:cf,cube_frag:lf,depth_vert:uf,depth_frag:hf,distanceRGBA_vert:ff,distanceRGBA_frag:df,equirect_vert:pf,equirect_frag:mf,linedashed_vert:gf,linedashed_frag:vf,meshbasic_vert:xf,meshbasic_frag:yf,meshlambert_vert:_f,meshlambert_frag:bf,meshmatcap_vert:Mf,meshmatcap_frag:Sf,meshnormal_vert:wf,meshnormal_frag:Tf,meshphong_vert:Af,meshphong_frag:Ef,meshphysical_vert:Cf,meshphysical_frag:Rf,meshtoon_vert:If,meshtoon_frag:Pf,points_vert:Uf,points_frag:Df,shadow_vert:Lf,shadow_frag:Ff,sprite_vert:Nf,sprite_frag:Bf},Z={common:{diffuse:{value:new Ce(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new pe},alphaMap:{value:null},alphaMapTransform:{value:new pe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new pe}},envmap:{envMap:{value:null},envMapRotation:{value:new pe},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new pe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new pe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new pe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new pe},normalScale:{value:new Y(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new pe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new pe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new pe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new pe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ce(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ce(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new pe},alphaTest:{value:0},uvTransform:{value:new pe}},sprite:{diffuse:{value:new Ce(16777215)},opacity:{value:1},center:{value:new Y(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new pe},alphaMap:{value:null},alphaMapTransform:{value:new pe},alphaTest:{value:0}}},Ia={basic:{uniforms:at([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.fog]),vertexShader:ge.meshbasic_vert,fragmentShader:ge.meshbasic_frag},lambert:{uniforms:at([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,Z.lights,{emissive:{value:new Ce(0)}}]),vertexShader:ge.meshlambert_vert,fragmentShader:ge.meshlambert_frag},phong:{uniforms:at([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,Z.lights,{emissive:{value:new Ce(0)},specular:{value:new Ce(1118481)},shininess:{value:30}}]),vertexShader:ge.meshphong_vert,fragmentShader:ge.meshphong_frag},standard:{uniforms:at([Z.common,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.roughnessmap,Z.metalnessmap,Z.fog,Z.lights,{emissive:{value:new Ce(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ge.meshphysical_vert,fragmentShader:ge.meshphysical_frag},toon:{uniforms:at([Z.common,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.gradientmap,Z.fog,Z.lights,{emissive:{value:new Ce(0)}}]),vertexShader:ge.meshtoon_vert,fragmentShader:ge.meshtoon_frag},matcap:{uniforms:at([Z.common,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,{matcap:{value:null}}]),vertexShader:ge.meshmatcap_vert,fragmentShader:ge.meshmatcap_frag},points:{uniforms:at([Z.points,Z.fog]),vertexShader:ge.points_vert,fragmentShader:ge.points_frag},dashed:{uniforms:at([Z.common,Z.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ge.linedashed_vert,fragmentShader:ge.linedashed_frag},depth:{uniforms:at([Z.common,Z.displacementmap]),vertexShader:ge.depth_vert,fragmentShader:ge.depth_frag},normal:{uniforms:at([Z.common,Z.bumpmap,Z.normalmap,Z.displacementmap,{opacity:{value:1}}]),vertexShader:ge.meshnormal_vert,fragmentShader:ge.meshnormal_frag},sprite:{uniforms:at([Z.sprite,Z.fog]),vertexShader:ge.sprite_vert,fragmentShader:ge.sprite_frag},background:{uniforms:{uvTransform:{value:new pe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ge.background_vert,fragmentShader:ge.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new pe}},vertexShader:ge.backgroundCube_vert,fragmentShader:ge.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ge.cube_vert,fragmentShader:ge.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ge.equirect_vert,fragmentShader:ge.equirect_frag},distanceRGBA:{uniforms:at([Z.common,Z.displacementmap,{referencePosition:{value:new I},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ge.distanceRGBA_vert,fragmentShader:ge.distanceRGBA_frag},shadow:{uniforms:at([Z.lights,Z.fog,{color:{value:new Ce(0)},opacity:{value:1}}]),vertexShader:ge.shadow_vert,fragmentShader:ge.shadow_frag}};Ia.physical={uniforms:at([Ia.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new pe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new pe},clearcoatNormalScale:{value:new Y(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new pe},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new pe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new pe},sheen:{value:0},sheenColor:{value:new Ce(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new pe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new pe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new pe},transmissionSamplerSize:{value:new Y},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new pe},attenuationDistance:{value:0},attenuationColor:{value:new Ce(0)},specularColor:{value:new Ce(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new pe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new pe},anisotropyVector:{value:new Y},anisotropyMap:{value:null},anisotropyMapTransform:{value:new pe}}]),vertexShader:ge.meshphysical_vert,fragmentShader:ge.meshphysical_frag};var Fn=(1+Math.sqrt(5))/2,ai=1/Fn,x1=[new I(-Fn,ai,0),new I(Fn,ai,0),new I(-ai,0,Fn),new I(ai,0,Fn),new I(0,Fn,-ai),new I(0,Fn,ai),new I(-1,1,-1),new I(1,1,-1),new I(-1,1,1),new I(1,1,1)];var y1=new Float32Array(16),_1=new Float32Array(9),b1=new Float32Array(4);var M1={[Ks]:js,[Qs]:no,[eo]:io,[Ei]:to,[js]:Ks,[no]:Qs,[io]:eo,[to]:Ei};var qr=new si,Of=new Set,Ua=!1;qr.onStart=()=>{Ua=!0};qr.onLoad=()=>{Ua=!1;for(let s of Of)s()};var mt=Uint8Array,ci=Uint16Array,kf=Int32Array,Da=new mt([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),La=new mt([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),zf=new mt([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),Fa=function(s,e){for(var t=new ci(31),n=0;n<31;++n)t[n]=e+=1<<s[n-1];for(var i=new kf(t[30]),n=1;n<30;++n)for(var r=t[n];r<t[n+1];++r)i[r]=r-t[n]<<5|n;return{b:t,r:i}},Na=Fa(Da,2),Ba=Na.b,Vf=Na.r;Ba[28]=258,Vf[258]=28;var Oa=Fa(La,0),Gf=Oa.b,T1=Oa.r,po=new ci(32768);for(Re=0;Re<32768;++Re)Jt=(Re&43690)>>1|(Re&21845)<<1,Jt=(Jt&52428)>>2|(Jt&13107)<<2,Jt=(Jt&61680)>>4|(Jt&3855)<<4,po[Re]=((Jt&65280)>>8|(Jt&255)<<8)>>1;var Jt,Re,Xi=(function(s,e,t){for(var n=s.length,i=0,r=new ci(e);i<n;++i)s[i]&&++r[s[i]-1];var o=new ci(e);for(i=1;i<e;++i)o[i]=o[i-1]+r[i-1]<<1;var a;if(t){a=new ci(1<<e);var c=15-e;for(i=0;i<n;++i)if(s[i])for(var l=i<<4|s[i],u=e-s[i],h=o[s[i]-1]++<<u,p=h|(1<<u)-1;h<=p;++h)a[po[h]>>c]=l}else for(a=new ci(n),i=0;i<n;++i)s[i]&&(a[i]=po[o[s[i]-1]++]>>15-s[i]);return a}),qi=new mt(288);for(Re=0;Re<144;++Re)qi[Re]=8;var Re;for(Re=144;Re<256;++Re)qi[Re]=9;var Re;for(Re=256;Re<280;++Re)qi[Re]=7;var Re;for(Re=280;Re<288;++Re)qi[Re]=8;var Re,ka=new mt(32);for(Re=0;Re<32;++Re)ka[Re]=5;var Re;var Hf=Xi(qi,9,1);var Wf=Xi(ka,5,1),ho=function(s){for(var e=s[0],t=1;t<s.length;++t)s[t]>e&&(e=s[t]);return e},Dt=function(s,e,t){var n=e/8|0;return(s[n]|s[n+1]<<8)>>(e&7)&t},fo=function(s,e){var t=e/8|0;return(s[t]|s[t+1]<<8|s[t+2]<<16)>>(e&7)},Xf=function(s){return(s+7)/8|0},qf=function(s,e,t){return(e==null||e<0)&&(e=0),(t==null||t>s.length)&&(t=s.length),new mt(s.subarray(e,t))};var Yf=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","extra field too long","date not in range 1980-2099","filename too long","stream finishing","invalid zip data"],Lt=function(s,e,t){var n=new Error(e||Yf[s]);if(n.code=s,Error.captureStackTrace&&Error.captureStackTrace(n,Lt),!t)throw n;return n},Zf=function(s,e,t,n){var i=s.length,r=n?n.length:0;if(!i||e.f&&!e.l)return t||new mt(0);var o=!t,a=o||e.i!=2,c=e.i;o&&(t=new mt(i*3));var l=function(Ge){var be=t.length;if(Ge>be){var Le=new mt(Math.max(be*2,Ge));Le.set(t),t=Le}},u=e.f||0,h=e.p||0,p=e.b||0,f=e.l,d=e.d,m=e.m,v=e.n,g=i*8;do{if(!f){u=Dt(s,h,1);var _=Dt(s,h+1,3);if(h+=3,_)if(_==1)f=Hf,d=Wf,m=9,v=5;else if(_==2){var b=Dt(s,h,31)+257,w=Dt(s,h+10,15)+4,S=b+Dt(s,h+5,31)+1;h+=14;for(var T=new mt(S),A=new mt(19),E=0;E<w;++E)A[zf[E]]=Dt(s,h+E*3,7);h+=w*3;for(var P=ho(A),R=(1<<P)-1,C=Xi(A,P,1),E=0;E<S;){var U=C[Dt(s,h,R)];h+=U&15;var y=U>>4;if(y<16)T[E++]=y;else{var D=0,L=0;for(y==16?(L=3+Dt(s,h,3),h+=2,D=T[E-1]):y==17?(L=3+Dt(s,h,7),h+=3):y==18&&(L=11+Dt(s,h,127),h+=7);L--;)T[E++]=D}}var z=T.subarray(0,b),N=T.subarray(b);m=ho(z),v=ho(N),f=Xi(z,m,1),d=Xi(N,v,1)}else Lt(1);else{var y=Xf(h)+4,M=s[y-4]|s[y-3]<<8,x=y+M;if(x>i){c&&Lt(0);break}a&&l(p+M),t.set(s.subarray(y,x),p),e.b=p+=M,e.p=h=x*8,e.f=u;continue}if(h>g){c&&Lt(0);break}}a&&l(p+131072);for(var O=(1<<m)-1,F=(1<<v)-1,k=h;;k=h){var D=f[fo(s,h)&O],V=D>>4;if(h+=D&15,h>g){c&&Lt(0);break}if(D||Lt(2),V<256)t[p++]=V;else if(V==256){k=h,f=null;break}else{var j=V-254;if(V>264){var E=V-257,Q=Da[E];j=Dt(s,h,(1<<Q)-1)+Ba[E],h+=Q}var ce=d[fo(s,h)&F],ne=ce>>4;ce||Lt(3),h+=ce&15;var N=Gf[ne];if(ne>3){var Q=La[ne];N+=fo(s,h)&(1<<Q)-1,h+=Q}if(h>g){c&&Lt(0);break}a&&l(p+131072);var se=p+j;if(p<N){var re=r-N,Fe=Math.min(N,se);for(re+p<0&&Lt(3);p<Fe;++p)t[p]=n[re+p]}for(;p<se;++p)t[p]=t[p-N]}}e.l=f,e.p=k,e.b=p,e.f=u,f&&(u=1,e.m=m,e.d=d,e.n=v)}while(!u);return p!=t.length&&o?qf(t,0,p):t.subarray(0,p)};var $f=new mt(0);var Jf=function(s){(s[0]!=31||s[1]!=139||s[2]!=8)&&Lt(6,"invalid gzip data");var e=s[3],t=10;e&4&&(t+=(s[10]|s[11]<<8)+2);for(var n=(e>>3&1)+(e>>4&1);n>0;n-=!s[t++]);return t+(e&2)},Kf=function(s){var e=s.length;return(s[e-4]|s[e-3]<<8|s[e-2]<<16|s[e-1]<<24)>>>0};function za(s,e){var t=Jf(s);return t+8>s.length&&Lt(6,"invalid gzip data"),Zf(s.subarray(t,-8),{i:2},e&&e.out||new mt(Kf(s)),e&&e.dictionary)}var jf=typeof TextDecoder<"u"&&new TextDecoder,Qf=0;try{jf.decode($f,{stream:!0}),Qf=1}catch{}var mo=15*Math.PI/180,Va=61*Math.PI/180,Mt=new I(Math.cos(mo)*Math.sin(Va),Math.sin(mo),Math.cos(mo)*Math.cos(Va));var td=[[-7420,13600,590,310,12,410,.46],[-6240,14040,410,175,7,355,.66],[-6870,15020,460,245,9,365,.48],[-6260,14740,320,165,5,320,.72],[-5540,14640,230,120,4,245,.58,66],[-5840,15290,140,100,2,198,.82],[-6790,15910,330,180,7,350,.42],[-6370,16100,210,115,5,320,.76,88],[-5820,15770,150,105,3,250,.66],[-6630,16580,205,100,4,296,.52],[-6060,16360,150,90,3,263,.47,92],[-6470,16990,95,65,2,208,.63],[-6150,17030,72,49,2,189,.78,45],[-5770,16080,62,48,1,173,.71,33],[-10010,16090,560,320,9,410,.47],[-8940,16480,390,240,6,349,.71],[-8150,15630,320,194,5,336,.52],[-9950,17310,380,200,6,360,.54],[-9020,17020,270,140,4,310,.68,85],[-8010,16900,250,150,5,317,.75],[-7230,17480,250,120,4,264,.52],[-9790,18280,270,190,5,358,.45],[-9280,18510,215,124,4,301,.73,75],[-8600,18260,174,120,3,264,.54],[-9630,18900,116,75,2,229,.65],[-8890,18830,95,60,2,201,.72],[-8020,18300,115,65,2,193,.61],[-5500,12480,440,245,8,344,.49],[-5020,11170,310,173,5,302,.7],[-4830,6930,505,254,11,442,.61],[-5370,7140,230,146,5,337,.76],[-5610,9770,625,248,13,432,.46],[-6170,10020,287,141,5,350,.72],[-6970,12740,530,278,11,435,.55],[-7480,12520,222,146,4,342,.62],[-7870,15180,407,207,8,405,.44],[-8460,16950,320,160,6,330,.69],[-9010,17870,243,125,4,312,.52]];var Ha=td.flatMap(([s,e,t,n,,,,i])=>i?[{x:s,z:e,rx:t,rz:n,height:i}]:[]);var gt=1320,Wa=2027.5,ue={left:492,division:3500,right:6490,head:198,landingEnd:838,workingToe:4170,shortRunJoint:2430,otherToe:2790};function ct(s){return 76-.014*(s-ue.head)-.096*Math.max(0,s-ue.landingEnd)}function Xa(s,e,t){if(e<0||e>10700||s<-5200||s>8250)return t;let n=X.smoothstep,{left:i,division:r,right:o,workingToe:a,shortRunJoint:c,otherToe:l}=ue,u=X.lerp(a,l,n(s,r-250,r+310)),h=X.lerp(u,c,n(s,r+680,r+1320)),p=Je(e),f=n(e,h+180,10600),d=n(e,100,930)*(1-n(e,6700,9400)),m=X.lerp(i,p.x-1450,f)-1660*d,v=X.lerp(o,p.x+1740,f),_=n(s,m-1380,m-160)*(1-n(s,v+80,v+1460))*n(e,0,185)*(1-f),y=n(e,h-1190,h-15),M=n(Math.abs(s-p.x),990,1560),x=y*(-10+M*(12+13*Math.sin(s/330+e/770))),b=i-145+55*Math.sin(e/365),w=(A,E)=>Math.exp(-(((e-A)/E)**2)),S=(136*w(2050,375)+158*w(3040,359))*Math.exp(-(((s-b)/475)**2))*(1-y),T=ct(Math.min(e,h))-158*(1-y)+x-S;return X.lerp(t,T,_)}function Yi(s,e,t,n){let i=X.clamp((s-e)/(t-e),0,1);return{x:n*i*i*(3-2*i),slope:n*6*i*(1-i)/(t-e)}}function go(s,e,t,n){let i=Math.max(0,s-e),r=Math.min(i/t,1);return{x:n*(t*(r**3-.5*r**4)+Math.max(0,i-t)),slope:n*r*r*(3-2*r)}}function Je(s,e="working"){let t=go(s,1140,7700,-.565),n=Wa+t.x,i=t.slope;if(s>5420){let r=Yi(s,5420,9340,-230),o=Yi(s,10150,13900,360),a=Yi(s,14160,18490,-415);n+=r.x+o.x+a.x,i+=r.slope+o.slope+a.slope}if(e!=="working"){let r=e==="seaward",o=r?go(s,5940,4380,-.218):go(s,8120,3150,.184),a=r?Yi(s,11060,15140,-435):Yi(s,10850,13920,235);n+=o.x+a.x,i+=o.slope+a.slope}return{x:n,normalScale:1/Math.hypot(1,i),slope:i}}function qa(s,e,t,n){let{size:i,step:r,left:o,back:a}=t,c=new Float32Array(s.length),l=new Uint8Array(c.length),u=X.smoothstep,h=["landward","seaward","working"];for(let p of h){c.set(s);let f=p==="working",d=p==="seaward",m=f?17:d?43:71;for(let v=1;v<i-1;v++){let g=a+(v+.5)*r;if(g<ue.workingToe-160)continue;let _=Je(g,p),y=u(g,ue.workingToe,ue.workingToe+1600),M=u(g,ue.workingToe-160,ue.workingToe+320),x=f?1:u(Math.abs(_.x-Je(g).x),180,830);if(x)for(let b of[-1,1]){let w=_.x+b*gt/(2*_.normalScale),S=b*4.3+m,T=n(g/475+m,S),A=n(g/168,S+7),E=n(g/980,S+3)+.53*n(g/303+9,S-4),P=u(g,7250,9720)*u(E,-.38,.51),R=(g-(b<0?14420:16140))/(b<0?640:510),C=(1-.8*P)*(1-.52*Math.exp(-R*R)),D=(d?b<0?.87:.76:b<0?.74:.62)*(1-.9*u(E,-.08,.68)),L=M*x*(f?C:D)*(.94+.06*T),z=u(g,6500,9400)*u(n(g/810+9,S+6)+.48*T,-.28,.58),N=23+y*(13+7*T+6*z)+(f?0:10),O=N+29+(f?14:37)*y+12*(.5+.5*A)+11*z,F=.2+1.52*u(n(g/230+34,S)+.58*n(g/76,S+2),-.55,.63),k=Math.max(2,Math.floor((w-262-o)/r)),V=Math.min(i-3,Math.ceil((w+262-o)/r)),j=Math.min(8,v,i-1-v),Q=Math.round(j*_.slope);for(let ce=k;ce<=V;ce++){let ne=o+(ce+.5)*r,se=ce+v*i,re=n(ne/93+m,g/119+3),Fe=(ne-w)*_.normalScale+6*A+7*re,Ge=Math.abs(Fe),be=L*(1-u(Ge,N*.67,O)),Le=O+10+17*re,B=Fe*b>0,H=(1-u(Math.abs(Ge-Le),3,(B?63:39)+9*T))*L*(.73+.34*re)*(B?F:.55+.27*F);if(!be&&!H)continue;let W=Math.min(ce,i-1-ce),K=j*i+X.clamp(Q,-W,W),J=(2*c[se]+c[se-K]+c[se+K]+c[se-2]+c[se+2])/6,oe=6+y*((f?38:34)+11*T+9*A+5*re+(f?27:9)*z),ie=u(E+.75*re,-.52,.52),xe=2+y*(13+(B?10:3)*ie+(B?9:3)*z);s[se]=X.lerp(c[se],J,.68*be)-oe*be+xe*H;let te=Math.min(e[se],(f?183:201)+7*y+9*re-(f?20:8)*z),ve=X.lerp(e[se],te,.82*be);e[se]=Math.round(X.lerp(ve,251,Math.min(1,.63*H))),l[se]=Math.max(l[se],Math.round(255*be))}}}}return l}function vo(s,e,t,n){let i=[[2,83],[56,84],[87,81],[151,78],[194,76],[194,17],[2,17]],r=[],o=[],a=[],c=[],l=[],u=i.length,h=e-s,p=Math.ceil(h/18);for(let d=0;d<=p;d++){let m=s+h*d/p;for(let v=0;v<u;v++){let[g,_]=i[v],y=Math.abs(Math.abs(m-Wa)-gt/2),x=(t&&v<5?Math.exp(-((y/(65+.12*g))**2)):0)*(.83+.17*Math.sin(Math.PI*g/194));if(r.push(m,_-8.5*x,g),o.push(g/410,m/620),a.push(.67+.49*x,.63+.44*x,.56+.4*x),c.push(x),d<p){let b=d*u+v,w=d*u+(v+1)%u;l.push(b,w,b+u,w,w+u,b+u)}}}for(let d=1;d<u-1;d++)l.push(0,d+1,d,p*u,p*u+d,p*u+d+1);let f=new Ve().setIndex(l);return f.setAttribute("position",new ee(r,3)),f.setAttribute("uv",new ee(o,2)),f.setAttribute("color",new ee(a,3)),f.setAttribute("wheelPolish",new ee(c,1)),f.computeVertexNormals(),new le(f,n)}var{workingToe:Zi,shortRunJoint:xo,otherToe:Ya}=ue,nd=[[750,Zi,345,475,530,91,-.24],[1580,Zi,287,279,505,36,.3],[1975,Zi,133,185,335,28,-.17],[3125,Zi,359,385,580,69,.23],[4930,xo,322,315,420,54,.19],[5560,xo,185,185,310,36,-.39],[6240,xo,410,450,620,82,.33],[3595,Ya+12,450,440,680,54,-.28],[4130,Ya+89,330,211,381,36,.26]],Nn=X.smoothstep;function Za(s,e,t){let n=new Int16Array(s.length);function i(o,a,c,l,u){let h=Math.max(0,Math.floor((o-c-t.left)/t.step)),p=Math.min(t.size,Math.ceil((o+c-t.left)/t.step)),f=Math.max(0,Math.floor((a-l-t.back)/t.step)),d=Math.min(t.size,Math.ceil((a+l-t.back)/t.step));for(let m=f;m<d;m++)for(let v=h;v<p;v++)u(t.left+(v+.5)*t.step-o,t.back+(m+.5)*t.step-a,v+m*t.size)}function r(o,a){s[o]+=a,n[o]+=Math.round(a);let c=Nn(a,0,40);e[o]=Math.round(X.lerp(e[o],248,.89*c))}for(let[o,a,c,l,u,h,p]of nd)i(o,a,c+80,Math.max(l,u)+165,(f,d,m)=>{let v=(f-.15*d-13*Math.sin(d/57+f/106)-8*Math.cos(d/29+o))/c,g=(h<46?32:-24)+p*f+30*Math.sin(f/61+o)+12*Math.sin(f/27+.6),_=d-g,y=1-Nn(Math.abs(v),.13,1),M=1-Nn(Math.abs(_)/(_<0?l:u),.025,1);if(!y||!M)return;let x=Je(a+d),b=Math.abs(Math.abs((o+f-x.x)*x.normalScale)-gt/2),w=a===Zi?Nn(b,74,211):1,S=1+.12*Math.sin(f/57+d/77)+.065*Math.sin(f/28-d/43);r(m,h*y*M*w*S)});for(let{x:o,z:a,rx:c,rz:l,height:u}of Ha){let h=145+.69*c,p=365+1.65*c,f=102+.82*l;i(o,a,p+f,p*.52+f,(d,m,v)=>{let g=.923*d+.385*m,_=-.385*d+.923*m,y=g-.23*c,M=y<0?h:p,x=y/M,b=Math.max(0,x),w=f*(1-.53*Math.min(1,b)),S=31*Math.sin(g/143+o*.003)+.08*g,T=(_-S)/w,A=Math.hypot(x,T),E=1-Nn(A,.07,1),P=Math.hypot((g+.72*h)/(.63*h),_/(1.16*f)),R=1-Nn(P,.14,1),C=1+.065*Math.sin(g/34+_/67)*Nn(A,.22,.75),U=Math.round(u*(E*C-.17*R));U&&r(v,U)})}return n}var Ze=X.smoothstep;function $a(s){return()=>(s=Math.imul(s,1664525)+1013904223>>>0,s/4294967296)}function Ja(s,e,t,n,i){let{left:r,back:o,size:a,step:c}=s,l=Math.max(0,Math.floor((e-n-r)/c)),u=Math.min(a,Math.ceil((e+n-r)/c)),h=Math.max(0,Math.floor((t-n-o)/c)),p=Math.min(a,Math.ceil((t+n-o)/c));for(let f=h;f<p;f++)for(let d=l;d<u;d++)i(r+(d+.5)*c-e,o+(f+.5)*c-t,d+f*a)}function Ka(s,e,t,n){let i=$a(77139);for(let r=0;r<264;r++){let o=ue.workingToe+450+i()*17100,a=Je(o),c=-3160+i()*6240,l=a.x+c,u=c<-1180?.64:.2;if(i()<u+.19*n(l/860+12,o/920))continue;let h=Math.atan(a.slope)+2.3*(i()-.5),p=170+390*i(),f=2+Math.floor(8*i()),d=.43+.57*i(),m=Ze(o,6800,10700)*(1-Ze(o,18900,21400))*Ze(n(l/610+16,o/790-8)+.43*n(l/1210,o/1310),-.29,.62);for(let v=0;v<f;v++){let g=l+(i()-i())*p,_=o+(i()-i())*p*1.22,y=73+i()**1.5*157,M=48+i()*82,x=h+(i()-.5)*1.8,b=Math.sin(x),w=Math.cos(x),S=d*(16+i()**1.1*43)*(1+.8*m),T=(i()-.5)*.88,A=i()<.7?1:-1;Ja(t,g,_,1.65*Math.max(y,M),(E,P,R)=>{let C=(E*b+P*w)/y,U=(E*w-P*b)/M+T*C*C,D=n((g+E)/69+4,(_+P)/73)*.18,L=Math.hypot(U*(1+.12*C),C)+D;if(L>1.5)return;let z=Ze(A*U+.35*C,-.26,.94),N=1-Ze(L,.15+.22*z,1.12-.14*z),O=(1-Ze(Math.abs(L-1.02),.055,.42))*z,F=.47+.53*Ze(e[R],166,239);s[R]+=S*F*(.57*O-N),e[R]=Math.round(X.lerp(e[R],183,.34*N)+.24*O*(252-e[R]))})}}}var id=[{pass:"seaward",from:4290,to:21230,near:-910,far:285,bend:11700,sway:410,gait:552,strength:.88,out:!1},{pass:"working",from:4820,to:20980,near:1140,far:620,bend:14300,sway:340,gait:618,strength:.78,out:!0},{pass:"landward",from:6070,to:20820,near:470,far:-360,bend:15300,sway:275,gait:530,strength:.78,out:!1},{pass:"seaward",from:8210,to:20530,near:-620,far:-850,bend:15600,sway:380,gait:680,strength:.62,out:!0},{pass:"working",from:7300,to:19210,near:2140,far:1050,bend:12400,sway:450,gait:559,strength:.68,out:!1},{pass:"working",from:8420,to:18110,near:-2010,far:235,bend:13600,sway:325,gait:573,strength:.91,out:!0},{pass:"seaward",from:9910,to:19550,near:-990,far:1250,bend:15700,sway:230,gait:534,strength:.84,out:!1}],rd=[{pass:"working",from:4240,to:21480,near:840,far:-205,bend:12740,sway:335,gait:478,strength:1.12,out:!1},{pass:"seaward",from:4760,to:20410,near:-1090,far:195,bend:12400,sway:290,gait:624,strength:.92,out:!0},{pass:"working",from:11980,to:17520,near:1780,far:-1610,bend:14800,sway:260,gait:466,strength:.97,out:!1},{pass:"working",from:6830,to:18560,near:-710,far:320,bend:13100,sway:390,gait:587,strength:1.03,out:!0},{pass:"working",from:7780,to:19120,near:-1020,far:-2310,bend:13450,sway:270,gait:529,strength:1.19,out:!1,followers:1},{pass:"seaward",from:9600,to:18350,near:-1060,far:1110,bend:13700,sway:320,gait:515,strength:1.17,out:!0,followers:1},{pass:"working",from:12250,to:16630,near:-2630,far:180,bend:14350,sway:165,gait:475,strength:1.23,out:!0},{pass:"working",from:15230,to:19240,near:380,far:-1510,bend:16910,sway:205,gait:545,strength:1.13,out:!1}];function Zr(s,e,t,n){let i=X.clamp((t-e.left)/e.step-.5,0,e.size-1),r=X.clamp((n-e.back)/e.step-.5,0,e.size-1),o=Math.floor(i),a=Math.floor(r),c=Math.min(o+1,e.size-1),l=a*e.size,u=Math.min(a+1,e.size-1)*e.size;return X.lerp(X.lerp(s[l+o],s[l+c],i-o),X.lerp(s[u+o],s[u+c],i-o),r-a)}function sd(s,e,t,n,i,r,o){let{x:a,z:c,heading:l,side:u,half:h,width:p,depth:f,heelLoad:d,toeLoad:m,drag:v}=i,g=h*(1.84+v);if(a+g<t.left||c+g<t.back||a-g>t.left+t.size*t.step||c-g>t.back+t.size*t.step)return;let _=Math.cos(l),y=Math.sin(l),M=p*1.72,x=h*1.48,b=Zr(s,t,a-_*M,c+y*M),w=Zr(s,t,a+_*M,c-y*M),S=Zr(s,t,a-y*x,c-_*x),T=Zr(s,t,a+y*x,c+_*x),A=(b+w+S+T)*.25,E=(w-b)/(2*M),P=(T-S)/(2*x),R=[],C=[],U=0,D=0;Ja(t,a,c,g,(N,O,F)=>{let k=_*N-y*O,V=y*N+_*O,j=u*k/p,Q=V/h;if(Math.abs(j)>2.12||Q<-1.55||Q>1.82+v)return;let ce=n((a+N)/54+21,(c+O)/62-11),ne=Math.abs(j-.06)/.79,se=Math.abs(Q+.61)/.4,re=.6*Math.hypot(ne,se)+.4*Math.max(ne,se)+.09*ce,Fe=Math.hypot((j+.1+.11*Q)/.98,(Q-.42)/.62)+.12*ce,Ge=Math.hypot((j-.38)/.49,(Q+.08)/.59),be=Math.max(d*(1-Ze(re,r?.13:.49,1.04)),m*(1-Ze(Fe,r?.18:.44,1.06)),Math.min(d,m)*.64*(1-Ze(Ge,.3,1))),Le=Ze(e[F],160,243);if(be>0){let te=A+k*E+V*P,ve=be*Math.max(0,s[F]-te+f*(.55+.45*Le));s[F]-=ve,U+=ve,ve>0&&(e[F]=Math.round(X.lerp(e[F],r?184:155,be*(r?.45:.73))),o&&(o[F]=Math.max(o[F],Math.round((r?167:245)*be))))}let B=Math.min(re,Fe,Ge),H=Ze(.73*j+.53*Q+.49*ce,-.32,.91),W=Ze(ce+.25*j,-.52,.56),K=(1-Ze(Math.abs(B-1.09),.06,.45))*(.27+.73*W)*H,J=Ze(B,.89,1.14)*(1-Ze(B,1.22,1.87))*(.15+.48*H),oe=.06+.55*(Q-.68)+.24*ce,ie=v*(1-Ze(Math.hypot((j-oe)/1.18,(Q-1.19)/(.48+v)),.17,1))*m,xe=(K+J+ie)*(.83+.17*ce);xe>0&&(R.push(F),C.push(xe),D+=xe)});let L=D?U*(r?.41:.63)/D:0,z=f*(r?.32:.4+.12*v);for(let N=0;N<R.length;N++){let O=R[N],F=z*Math.tanh(L*C[N]/z);s[O]+=F;let k=Ze(F,0,24);e[O]=Math.round(X.lerp(e[O],251,.52*k)),o&&(o[O]=Math.round(o[O]*(1-.73*k)))}}function yo(s,e,t,n,i,r){let o=i==="earlier",a=$a(o?94021:15069);for(let c of o?id:rd){let l=a()*Math.PI*2,u=h=>c.near+(c.far-c.near)*Ze(h,c.bend-1950,c.bend+1950)+c.sway*(Math.sin(h/1730+l)+.32*Math.sin(h/695+l*2));for(let h=0;h<1+(c.followers??0);h++){let p=123+25*a(),f=50+15*a(),d=l+a()*2,m=c.gait*(.91+.15*a()),v=a()*m,g=M=>h*(120+255*Math.sin(M/1070+d)),_=M=>u(M)+g(M),y=c.out?c.from+v:c.to-v;for(let M=0;y>=c.from&&y<=c.to;M++){let x=M%2===0?1:-1,b=Je(y,c.pass),w=b.slope+(_(y+60)-_(y-60))/120,S=Math.atan(w)+(c.out?0:Math.PI),T=(72+a()*38)*x,A=b.x+_(y)+Math.cos(S)*T,E=y-Math.sin(S)*T;if(y+=(c.out?1:-1)*m*(.76+.46*a())/Math.hypot(1,w),a()<(o?.2:.045))continue;let P=Ze(n(A/580+47,E/695-14),-.61,.59),R=(36+(o?22:48)*P+23*a())*c.strength*(o?.67:1),C=a(),U=C<.18?.22+C:.76+.22*a(),D=C>.84?.35+.16*a():.81+.19*a();sd(s,e,t,n,{x:A,z:E,side:x,half:p,width:f,heading:S+x*(.05+.17*a())+(a()-.5)*.37,depth:R,heelLoad:U,toeLoad:D,drag:.14+.72*a()**1.5},o,r)}}}}function ja(s,e,t){let{size:n,step:i,left:r,back:o}=t,a=new Float32Array(s.length),c=[];for(let f=1;f<n-1;f++){let d=o+(f+.5)*i;if(d<ue.workingToe+300||d>22e3)continue;let m=Math.max(1,Math.floor((Je(d,"seaward").x-1620-r)/i)),v=Math.min(n-2,Math.ceil((Je(d,"landward").x+1610-r)/i));m<=v&&c.push({first:f*n+m,last:f*n+v})}function l(f,d,m,v){let g=s[f]-s[d],_=Math.abs(g);if(_<=.58*m)return;let y=X.clamp((250-.5*(e[f]+e[d]))/85,0,1),M=_-m*(.58+.18*y);if(M<=0)return;let x=Math.sign(g)*M*v;a[f]-=x,a[d]+=x}if(!c.length)return;let u=c[0].first-1,h=c[c.length-1].last+n+1,p=i*Math.SQRT2;for(let f=0;f<6;f++){for(let{first:d,last:m}of c)for(let v=d;v<=m;v++)l(v,v+1,i,.145),l(v,v+n,i,.145),l(v,v+n-1,p,.075),l(v,v+n+1,p,.075);for(let d=u;d<=h;d++)s[d]+=a[d],a[d]=0}}var Ot=16600;function Qa(s,e,t,n,i,r,o){let a=[s];for(let c=0;c<t;c++){let l=s+e*c/t,u=s+e*(c+1)/t,h=e!==Ot?1:u>r&&l<o?18:u>n&&l<i?9:1;for(let p=1;p<=h;p++)a.push(l+(u-l)*p/h)}return a}function _o(s,e){let t=[s[0]];for(let n=1;n<s.length;n++){let i=s[n-1],r=s[n];e((i+r)/2)&&t.push((2*i+r)/3,(i+2*r)/3),t.push(r)}return t}function Bn(s,e,t,n,i){let r=Qa(s,t,i,-10200,e===0?7150:3300,-10300,1250),o=Qa(e,n,i,200,20800,8600,19800),a=v=>v>ue.workingToe-510&&v<ue.workingToe+240,c=v=>v>ue.shortRunJoint-510&&v<ue.otherToe+300,l=t===Ot&&n===Ot&&e===0,u=l?_o(o,v=>a(v)||c(v)):o,h=l&&s===0?_o(r,v=>v>330&&v<3600):r,p=l&&s===0?_o(r,v=>v>3200&&v<6660):r,f=u.map(v=>a(v)?h:c(v)?p:r),d=f.reduce((v,g)=>v+g.length,0),m=2*d-f[0].length-f[f.length-1].length-2*(f.length-1);return{zs:u,rows:f,count:d,triangles:m,casts:s<14500&&s+t>-1e4&&e<31e3&&e+n>4e3}}function bo(){let s=[];for(let r=-2;r<2;r++)for(let o=-2;o<2;o++)s.push(Bn(o*Ot,r*Ot,Ot,Ot,39));let e=2*Ot,t=205e3,n=6*Ot,i=-4*Ot;return s.push(Bn(-t,-e,t-e,t+e,40),Bn(0,i,e,-e-i,78),Bn(e,i,n-e,e-i,180),Bn(e,e,n-e,t-e,40),Bn(n,-e,t-n,t+e,40),Bn(-e,e,2*e,t-e,30)),s}var Mo=new Float32Array(1),od=new Int32Array(Mo.buffer);function ec(s,e){return Mo[0]=s,od[0]+=e>>>1^-(e&1),Mo[0]}var On=class{a=0;b=0;c=0;d=0;predict(){return 4*(this.a+this.c)-6*this.b-this.d}push(e){this.d=this.c,this.c=this.b,this.b=this.a,this.a=e}},$i=class extends On{rows=[];column=0;hasHistory=!1;vertical=0;beginRow(e,t){this.rows[0]?.length!==e?this.rows=Array.from({length:5},()=>new Float64Array(e)):this.rows.unshift(this.rows.pop()),this.column=0,this.hasHistory=t,this.a=this.b=this.c=this.d=0}predict(){if(!this.hasHistory)return super.predict();let e=this.column,t=this.rows;return this.vertical=4*(t[1][e]+t[3][e])-6*t[2][e]-t[4][e],this.vertical+(2*this.a-this.b)}push(e){this.rows[0][this.column++]=e,super.push(this.hasHistory?e-this.vertical:e)}},$r=class{height=new $i;normalX=new $i;normalZ=new $i;previousRow;previousZ=0;step=0;rowsSeen=0;beginRow(e,t){let n=t-this.previousZ;(!(this.previousRow===e||this.previousRow?.length===e.length&&e.every((o,a)=>o===this.previousRow[a]))||this.rowsSeen>=2&&Math.abs(n-this.step)>1e-6)&&(this.rowsSeen=0);let r=this.rowsSeen>=4;this.height.beginRow(e.length,r),this.normalX.beginRow(e.length,r),this.normalZ.beginRow(e.length,r),this.rowsSeen++,this.previousRow=e,this.previousZ=t,this.step=n}};function tc(s,e){let t=2166136261;for(let n of[s,e]){let i=new Uint32Array(n.buffer,n.byteOffset,n.length);for(let r=0;r<i.length;r++)t=Math.imul(t^i[r],16777619)}return t>>>0}function nc(s){let e=new DataView(s.buffer,s.byteOffset,s.byteLength);if(s.length<8)throw new Error("Incomplete sand survey");let t=e.getUint32(0,!0),n=t===860114515;if(!n&&t!==843337299)throw new Error("Unknown sand survey");let i=e.getUint32(4,!0),r=new Map,o=8;for(let a=0;a<i;a++){let c=n?28:24;if(o+c>s.length)throw new Error("Incomplete sand tile header");let l=e.getUint32(o,!0),u=e.getUint32(o+4,!0),h=[];if(l>=22||u===0||r.has(l))throw new Error("Invalid sand tile");let p=n?e.getUint32(o+24,!0):void 0,f=[0,1,2,3].map(d=>e.getUint32(o+8+4*d,!0));o+=c;for(let d of f){if(d<u||o+d>s.length)throw new Error("Incomplete sand tile");let m=s.subarray(o,o+d),v=0,g=0;for(let _ of m){if(g++,g===5&&_>15)throw new Error("Invalid terrain residual");_<128&&(v++,g=0)}if(v!==u||g)throw new Error("Wrong number of terrain samples");h.push(m),o+=d}r.set(l,{count:u,channels:h,shapeHash:p})}if(o!==s.length)throw new Error("Unexpected sand survey length");return r}function ic(s){let e=[0,0,0,0];function t(n){let i=s[n],r=e[n],o=i[r++],a=o&127,c=7;for(;o>=128;)o=i[r++],a|=(o&127)<<c,c+=7;return e[n]=r,a>>>0}return{value:(n,i)=>ec(i,t(n)),normalY(n,i){let r=t(3);return{y:ec(Math.sqrt(Math.max(0,1-n*n-i*i)),r>>>1),sourceHeight:!!(r&1)}}}}var li=2*Math.PI,$=X.smoothstep;function wo(s){return()=>(s=Math.imul(s,1664525)+1013904223>>>0,s/4294967296)}function ud(s){let e=$(s,14e3,53200)*(1-$(s,77500,98200));return-22500+1900*Math.sin(s/12500)+.085*s-e*(44700+3e3*Math.sin(s/9400))}function kn(s){return 2450-.425*s+460*Math.sin(s/4200)}function hd(s,e){return(1-$(s+.035*e,-7e3,-4e3))*(1-$(e,9300,15300))}function fd(s,e){if(e<4e3||e>31e3||s<-1e4||s>14500)return 0;let t=1/Math.sqrt(1+.615**2),n=.615*t,i=s-840,r=e-16e3,o=-n*i+t*r,a=t*i+n*r;if(o<=-1e4||o>=13200||a<-5500||a>9600)return 0;let c=380*Math.sin(o/1430+.35)+160*Math.sin(o/750-.5)+65*Math.sin(o/420),l=a-c,u=$(o,-1e4,-2400)*(1-$(o,6300,13200)),h=(v,g)=>Math.exp(-(((o-v)/g)**2)),p=840*h(-3400,1600)+740*h(-520,1060)+1050*h(2e3,1350)+660*h(4730,930)+1020*h(6780,1380),f=610*h(-3830,1e3)+415*h(-1760,760)+125*h(3660,335),m=u*(750+p-f+50*Math.sin(o/340+.83)+50*Math.cos(o/570))-(l<0?.56:.253)*(Math.sqrt(l*l+44100)-210);return m>170?m-85:Math.max(0,m)**2/340}function dd(s,e){if(e<3700||e>18100||s>-2700||s<-10200)return 0;let t=-4380-.342*(e-5100)+150*Math.sin(e/790)+70*Math.sin(e/430+.6),n=s-t;if(Math.abs(n)>2600)return 0;let i=(a,c)=>Math.exp(-(((e-a)/c)**2)),r=255*i(6100,870)+335*i(8220,1110)+280*i(11070,1070)+305*i(13650,1340)+205*i(16170,880),o=n<0?610+75*Math.sin(e/680):1090;return r*Math.exp(-((n/o)**2))*$(e,3700,5150)*(1-$(e,16800,18100))*(1-$(Math.abs(n),1950,2600))}function To(s,e){return e?-38100-.28*(s-32500)+1750*Math.sin((s-31600)/8550):-17300-.39*(s-19e3)+1290*Math.sin((s-16700)/5870)+410*Math.sin(s/2310)}var pd=[[22100,0,19,1800],[25800,0,41,2050],[28e3,0,21,1040],[37e3,0,26,1830],[41500,0,39,2500],[46700,0,23,1310],[52300,0,18,1160],[42600,1,29,2100],[54400,1,21,1660],[64600,1,32,2360]];function md(s,e){if(e>-11e3||s<19600||s>69e3)return 0;let t=0;for(let[n,i,,r]of pd){let o=(s-n)/r;if(Math.abs(o)>1.4)continue;let a=(e-To(s,!!i)-440-190*Math.sin(s/565))/1040;Math.abs(a)>1.6||(t=Math.max(t,1-$(o*o+a*a,.12,1.75)))}return t*(.68+.19*Math.sin(s/810+e/611)+.12*Math.cos(s/429-e/725))}function gd(s,e){if(s<=12400||s>=92500||e>=-3900||e<=-65400)return 0;let t=(c,l)=>Math.exp(-(((s-c)/l)**2)),n=To(s,!1)-e,i=To(s,!0)-e,r=$(s,12400,23700)*(1-$(s,60300,78600))*(1250+785*t(26300,3710)+470*t(41900,5900)-706*t(33500,2970)),o=$(s,27600,39400)*(1-$(s,71400,92500))*(1770+695*t(43800,5540)+740*t(66100,7150)-485*t(53e3,4620)),a=(c,l,u)=>Math.exp(-((c/(c<0?l:u))**2));return r*a(n,4430,7740)+o*a(i,5600,9160)}function Ji(s,e){let t=Math.hypot(Math.max(0,-s,s-7200),Math.max(0,e,-9800-e)),n=$(t,170,2400),i=(m,v,g,_)=>Math.exp(-(((s-m)/g)**2+((e-v)/_)**2)),r=740*i(-6750,-1800,3900,10300)+940*i(13600,-5e3,4200,11e3)+410*i(-14300,-1e4,5200,6300),o=340*i(-4200,3900,2200,1470)+360*i(-7090,6300,2050,1650)+210*i(-2670,1350,1710,970)+230*i(-9530,8410,2740,1360),a=85*Math.sin(s/2800+e/1600)+55*Math.cos(s/860-e/3200)+27*Math.sin(s/570+e/890),c=$(Math.abs(s-kn(e)),950,2550),l=74*Math.sin(s/640+e/970+.8*Math.cos(e/670))+35*Math.sin(e/410-s/1350),u=117*i(-365,-870,620,1320)+43*i(200,190,540,740)+64*i(6600,180,790,840),h=120*i(-5390,12600,1030,1550)+95*i(-6450,15100,1040,1250)+64*i(-7260,17850,900,1300),p=n*(r*(.43+.57*c)+(a+l)*(.34+.66*c)+o+h)+u+fd(s,e)+dd(s,e)+gd(s,e),f=X.lerp(p,-405+.11*p,hd(s,e)),d=$(e-ud(s),-4500,4200);return Xa(s,e,X.lerp(-1260,f,d))}var Jr=27200,Kt=-14500,jt=-3600;var rc,Ki;function sc(){return rc??=lc(Eo())}function oc(s,e){return(Ki??sc()).elevation(s,e)}function zn(s,e){return Ji(s,e)+oc(s,e)}function ac(s,e){return(Ki??sc()).buriedDepth(s,e)}function vd(s,e,t,n){let i=Math.exp(-(((s-kn(e))/1700)**2)),r=(1-.5*i)*(.81+.16*Math.sin(s/2300+e/1600)),o=$(t,-650,-80),c=(.95+.025*Math.sin(s/440+e/1570)+.02*Math.cos(e/660-s/1220))*(1-.075*i),l=(1-$(s-kn(e),-1020,-220))*$(e,0,6800),u=md(s,e);return n.setRGB(c*(1-.14*l)*(.64+.36*o)*r**.12*(1-.36*u),c*(1-.11*l)*(.7+.3*o)*r**.11*(1-.23*u),c*(1-.08*l)*(.74+.26*o)*r**.09*(1-.29*u))}function Eo(s){let t=Jr/1280,n=wo(2083),i=Float32Array.from({length:256*256},()=>2*n()-1);function r(x,b){let w=Math.floor(x),S=Math.floor(b),T=x-w,A=b-S,E=T*T*(3-2*T),P=A*A*(3-2*A),R=w&255,C=S&255,U=w+1&255,D=S+1&255;return(1-P)*((1-E)*i[C*256+R]+E*i[C*256+U])+P*((1-E)*i[D*256+R]+E*i[D*256+U])}let o=1280*1280,a=new Float32Array(o),c=new Uint8Array(4*o),l=new Uint8Array(o);for(let x=0;x<1280;x++){let b=jt+(x+.5)*t,w=kn(b);for(let S=0;S<1280;S++){let T=Kt+(S+.5)*t,A=S+x*1280,E=1-$(Math.abs(T-w),580,3200),P=r(T/1150+9,b/1260+19),R=r(T/360,b/220),C=r(T/102+4,b/103),U=r(T/176+.52*R,b/226+.53*P),D=.28+.72*$(R+.55*P,-.72,.58),L=.78*T+.63*b+115*Math.sin(b/880+T/1190)+260*P+85*R,z=li*L/248,N=$(r(T/560-7,b/410+12)+.32*P,-.14,.65),O=N*(1-.65*E),F=li*(.94*T+.31*b+128*R+160*P)/207,k=(Math.cos(z)+.26*Math.sin(2*z))*(1+9*O)+2*(1-N)*Math.cos(F),V=(1-$(Math.abs(T-w+820),1700,3900))*$(b,3400,9300)*(1-$(b,19900,22700)),j=0;if(V>0){let ce=-.64*T+.77*b,ne=.77*T+.64*b,se=r(ce/316+3,ne/540-8),re=r(ce/150,ne/320),Fe=(ne+77*se+30*re+108*P)/133,Ge=Fe-Math.floor(Fe),be=.29+.05*R,Le=Ge<be?$(Ge,0,be):1-$(Ge,be,1),B=$(r(ce/121-12,ne/218+4)+.35*R,-.36,.53);j=V*(1+19*B*B)*(Le-.43)*(.7+.3*D)}a[A]=(15-5*V)*R+(6-2*V)*C+26*P+k+j-(15-6*V)*$(U+.25*C,.18,.64)*D;let Q=V*(.46+.54*$(U+.48*R+.29*P,-.58,.72));l[A]=X.clamp(245+6*P+4*C+7*R-13*E*D-61*Q,144,255)}}function u(x,b,w,S,T,A,E){let P=Math.cos(w),R=Math.sin(w),C=S+T+Math.abs(E);for(let U=Math.max(0,Math.floor((b-C-jt)/t));U<Math.min(1280,(b+C-jt)/t);U++)for(let D=Math.max(0,Math.floor((x-C-Kt)/t));D<Math.min(1280,(x+C-Kt)/t);D++){let L=Kt+(D+.5)*t-x,z=jt+(U+.5)*t-b,N=(-R*L+P*z)/S;if(Math.abs(N)>=1)continue;let O=P*L+R*z-E*N*N,F=O<0?1-$(-O,0,T*.36):1-$(O,0,T),k=1-$(Math.abs(O+T*.63),T*.11,T*.71),V=1-$(Math.abs(N),.18,1),j=D+U*1280;a[j]+=A*V*(F-.38*k);let Q=F*V*Math.min(1,A/19);l[j]=Math.round((l[j]+(249-l[j])*.73*Q)*(1-.055*k*V))}}for(let x=-2400;x<22300;x+=275)for(let b=-12100;b<9500;b+=315){let w=b+(n()-.5)*430,S=x+(n()-.5)*380,T=r(w/820+12,S/690-4)+.5*r(w/360,S/580+8);if(n()>.14+.76*$(T,-.65,.6)||S<1500&&w>-300&&w<7400)continue;let A=$(Math.abs(w-kn(S)),290,1850),E=.52+.64*r(w/670,S/1220)+.75*(n()-.5),P=1-(.54-.31*A)*$(S,3800,11600)*(1-$(Math.abs(w-kn(S)+650),2250,5100));u(w,S,E,(84+n()*154)*P,(60+n()*101)*P,(15+n()*28)*(.75+.25*A)*P,(n()-.45)*85*P)}for(let[x,b,w,S,T,A,E]of[[220,10060,.59,460,280,54,102],[-290,10690,.38,650,330,77,-120],[-510,11150,.48,438,285,67,70],[-1150,11640,.78,570,360,81,135],[-1230,11940,.51,350,220,46,-50],[-1510,12620,.35,615,295,68,142],[-1890,13220,.65,412,257,55,-81],[-4307,17415,.47,360,205,44,76],[-4510,17710,.68,282,186,38,-63]])u(x,b,w,S,T,A,E);let h=wo(109735);for(let x=6100;x<21400;x+=87)for(let b=-3900;b<2100;b+=94){let w=x+(h()-.5)*150,S=kn(w)+b+(h()-.5)*159,T=.4+.54*$(r(S/390+34,w/455-2)+.53*r(S/740,w/980),-.61,.62),A=(1-$(Math.abs(b+900),1950,3350))*$(w,6100,9400)*(1-$(w,19400,21400));if(h()>A*T)continue;let E=.93+1.36*r(S/435-5,w/510)+1.55*(h()-.5);u(S,w,E,28+h()*44,29+h()*40,6+h()*13,(h()-.42)*42)}let p=new Uint8Array(o);for(let x=0;x<1280;x++){let b=jt+(x+.5)*t;if(b<4400||b>21700)continue;let w=Je(b),S=$(b,4400,8300)*(1-$(b,19900,21700)),T=-1840+250*Math.sin(b/1750)+180*Math.sin(b/870+1);for(let A=0;A<1280;A++){let E=Kt+(A+.5)*t,P=A+x*1280,R=(E-w.x)*w.normalScale;if(R<-3950||R>1480)continue;let C=r(E/1190+26,b/1520-6),U=r(E/335,b/480+6),D=(1-$(Math.abs(R-T-260*C),590,1570))*S,L=(1-$(Math.abs(R),710,1450))*S,z=$(r(E/495-9,b/710+16)+.27*U,-.51,.48),O=(.41*E+.91*b+72*Math.sin(b/680+E/820)+112*C+33*U)/192+.18*Math.sin(E/390-b/530),F=O-Math.floor(O),k=.33-.061*z+.037*U,V=F<k?$(F,0,k):1-$(F,k,1),j=(19+22*$(C+.53*U,-.61,.39))*(.16+.84*z),Q=Math.max(D*(.6+.32*z),L*(.25+.22*$(U,-.51,.57))),ce=17*C+5*U+(V-.46)*j*D;a[P]=X.lerp(a[P],ce,Q);let ne=D>L?230+23*V:213;l[P]=Math.round(X.lerp(l[P],ne,.79*Q)),p[P]=Math.round(255*Q)}}for(let x=0;x<1280;x++){let b=jt+(x+.5)*t;if(b<0||b>7900)continue;let w=Je(b),S=$(b,ue.shortRunJoint,7500),T=X.lerp(ue.left,w.x-1050,S),A=X.lerp(ue.right,w.x+1050,S);for(let E=0;E<1280;E++){let P=Kt+(E+.5)*t,R=E+x*1280,C=$(P,T-660,T)*(1-$(P,A,A+560))*$(b,0,180)*(1-$(b,ue.workingToe+250,7900));a[R]*=1-.9*C,l[R]=Math.round(X.lerp(l[R],211,.68*C))}}let f={size:1280,step:t,left:Kt,back:jt};Ka(a,l,f,r),yo(a,l,f,r,"earlier",p);let d=qa(a,l,f,r);for(let x=0;x<o;x++)d[x]=Math.max(d[x],p[x]);yo(a,l,f,r,"recent",d),ja(a,l,f);let m=Za(a,l,f);s?.({heights:a,burial:m,size:1280});let v=Math.hypot(Mt.x,Mt.z),g=[1.2,2.4,3.8,5.6,7.9,11.5,16.7,24.3].map(x=>{let b=Math.round(Mt.x/v*x),w=Math.round(Mt.z/v*x);return{x:b,z:w,index:w*1280+b,rise:Math.hypot(b,w)*t*Mt.y/v}}),_=[1,-1,1280,-1280,1281,-1281,1279,-1279],y=t*Math.SQRT2;for(let x=0;x<1280;x++)for(let b=0;b<1280;b++){let w=b+x*1280,S=(a[x*1280+Math.min(1279,b+1)]-a[x*1280+Math.max(0,b-1)])/(2*t),T=(a[Math.min(1279,x+1)*1280+b]-a[Math.max(0,x-1)*1280+b])/(2*t),A=$(Math.min(b,x,1280-b-1,1280-x-1),0,12);c[4*w]=X.clamp(Math.round(128-82*S*A),0,255),c[4*w+1]=X.clamp(Math.round(128-82*T*A),0,255);let E=0;if(b>24&&x>24&&b<1255&&x<1255)for(let R of g)E=Math.max(E,a[w+R.index]-a[w]-R.rise);c[4*w+2]=255*(1-.98*$(E,0,8)*A);let P=1;if(b>5&&x>5&&b<1274&&x<1274){let R=a[w];for(let C=0;C<_.length;C++){let U=_[C],D=C<4?t:y,L=Math.max(0,a[w+U]-R,(a[w+2*U]-R)/2,(a[w+4*U]-R)/4)/D;P-=.125*L*L/(1+L*L)}}c[4*w+3]=255*(1-A*(1-P))}let M=new Uint8Array(2*o);for(let x=0;x<o;x++)M[2*x]=l[x],M[2*x+1]=d[x];return{bytes:c,soil:M,heights:a,burial:m,size:1280}}function Ao(s,e,t=1){let n=Jr/e;return(i,r)=>{let o=(i-Kt)/n-.5,a=(r-jt)/n-.5,c=Math.floor(o),l=Math.floor(a);if(c<0||l<0||c+1>=e||l+1>=e)return 0;let u=o-c,h=a-l,p=c+e*l;return((1-h)*((1-u)*s[p*t]+u*s[(p+1)*t])+h*((1-u)*s[(p+e)*t]+u*s[(p+e+1)*t]))*$(Math.min(o,a,e-o-1,e-a-1),0,12)}}function cc({heights:s,burial:e,size:t}){return{elevation:Ao(s,t),buriedDepth:Ao(e,t)}}function lc(s){let{bytes:e,soil:t,size:n}=s;return{...cc(s),bytes:e,soil:t,size:n,packingAt:Ao(t,n,2)}}function uc(s,e){let t=Ki;Ki=cc(s);try{return e()}finally{Ki=t}}var xd,yd;function hc(s){rc=lc(s.yard),xd=s.ripples,yd=s.tiles}var _d=768,bd=2048;function fc(){let s=_d,e=bd,t=e/s,n=s*s,i=wo(1408),r=new Float32Array(n),o=new Uint8Array(n*4);for(let u=0;u<s;u++){let h=li*u/s;for(let p=0;p<s;p++){let f=li*p/s,d=p+u*s,m=1.15*Math.sin(2*f+h+.52*Math.sin(h))+1.7*Math.sin(f-h)+.35*Math.cos(3*f+2*h),v=2*f+12*h+m,g=2*f+11*h+1.2*Math.cos(f+h),_=.15+.75*$(Math.sin(f-2*h)+.5*Math.cos(2*f+h),-.25,.9),y=(1-_)*(Math.sin(v)-.22*Math.sin(2*v))+_*(Math.sin(g)-.22*Math.sin(2*g));r[d]=1.8*y+.42*Math.cos(5*f-2*h)+.65*(i()-.5)}}for(let u=0;u<1030;u++){let h=i()*e,p=i()*e,f=.57+.58*Math.sin(li*(h-p)/e)+(i()-.5)*1.66,d=Math.cos(f),m=Math.sin(f),v=17+i()*36,g=19+i()*32,_=4.2+i()*10,y=(i()-.45)*21,M=v+g+Math.abs(y);for(let x=Math.floor((p-M)/t);x<(p+M)/t;x++)for(let b=Math.floor((h-M)/t);b<(h+M)/t;b++){let w=b*t-h,S=x*t-p,T=(-m*w+d*S)/v;if(Math.abs(T)>=1)continue;let A=d*w+m*S-y*T*T,E=A<0?1-$(-A,0,g*.47):1-$(A,0,g),P=1-$(Math.abs(A+g*.68),g*.09,g*.68);r[(x+s)%s*s+(b+s)%s]+=_*(1-$(Math.abs(T),.12,1))*(E-.35*P)}}let a=2*e/s,c=Math.hypot(Mt.x,Mt.z),l=[1.5,3,5,8,12,18,28].map(u=>{let h=Math.round(Mt.x*u/c),p=Math.round(Mt.z*u/c);return[h,p,Math.hypot(h,p)*t*Mt.y/c]});for(let u=0;u<s;u++)for(let h=0;h<s;h++){let p=h+u*s,f=(r[u*s+(h+1)%s]-r[u*s+(h+s-1)%s])/a,d=(r[(u+1)%s*s+h]-r[(u+s-1)%s*s+h])/a,m=Math.hypot(f,d,1),v=0;for(let[g,_,y]of l)v=Math.max(v,r[(u+_)%s*s+(h+g)%s]-r[p]-y);o.set([128-127*f/m,128-127*d/m,255*$(r[p],-4.3,9.6),255*(1-$(v,0,2.2))],4*p)}return o}function So(s,e,t,n){if(s<0||n<=0)return 0;let i=Math.max(1,s),r=Math.hypot(i,n),o=a=>Math.atan(a/i)-i/r*Math.atan(a/r);return(o(t)-o(e))/li}function Md(s,e,t){let n=So(t,-s,7200-s,3570-e),i=So(-s,-9800-t,-t,3570-e),r=So(s-7200,-9800-t,-t,3570-e);return 1-.85*(n+i+r)}function Sd(s,e,t){return t.set(Ji(s-60,e)-Ji(s+60,e),120,Ji(s,e-60)-Ji(s,e+60)).normalize()}function wd(s,e){if(e.count!==s.count)return;let t=pc(s,e);return e.shapeHash===void 0||tc(t.position,t.normal)===e.shapeHash?t:void 0}function dc(s,e){return(e&&wd(s,e))??pc(s)}function pc(s,e){let{count:t,rows:n,zs:i,triangles:r}=s,o=e?ic(e.channels):void 0,a=e?.shapeHash!==void 0?new $r:void 0,c=new Float32Array(t*3),l=new Float32Array(t*3),u=new Float32Array(t*3),h=new Float32Array(t*2),p=new Float32Array(t*2),f=new Float32Array(t),d=t>65535?new Uint32Array(r*3):new Uint16Array(r*3),m=new Ce,v=new I,g=0,_=0,y=0;for(let M=0;M<n.length;M++){let x=n[M],b=i[M],w=g;a?.beginRow(x,b);let S=a?.height??new On,T=a?.normalX??new On,A=a?.normalZ??new On;for(let E of x){let P=g*3,R=g*2,C;if(o){let U=a?oc(E,b):0;C=o.value(0,a?S.predict()+U:S.predict()),S.push(C-U);let D=o.value(1,T.predict()),L=o.value(2,A.predict());T.push(D),A.push(L);let z=o.normalY(D,L);v.set(D,z.y,L),c[P+1]=C,z.sourceHeight&&(C=zn(E,b))}else C=zn(E,b),c[P+1]=C,Sd(E,b,v);c[P]=E,c[P+2]=b,h[R]=(E+.14*b+120*Math.sin(b/1600))/1150,h[R+1]=(b-.14*E+170*Math.sin(E/1050)+110*Math.sin(b/2100))/1150,p[R]=(E-Kt)/Jr,p[R+1]=(b-jt)/Jr,f[g]=Md(E,C,b),vd(E,b,C,m).toArray(u,P),v.toArray(l,P),g++}if(M>0){let E=n[M-1],P=0,R=0;for(;P+1<E.length||R+1<x.length;){let C=E[P+1]??1/0,U=x[R+1]??1/0;C<=U&&(d[_++]=y+P,d[_++]=w+R,d[_++]=y+P+1,P++),U<=C&&(d[_++]=y+P,d[_++]=w+R,d[_++]=w+R+1,R++)}}y=w}return{indices:d,position:c,uv:h,yardUV:p,sky:f,color:u,normal:l}}async function Co(s){if(!s.ok)throw new Error("Cannot read coast terrain");let e=s.body&&typeof DecompressionStream<"u"?new Uint8Array(await new Response(s.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()):za(new Uint8Array(await s.arrayBuffer()));return nc(e)}async function mc(s){return Co(await fetch(s))}function Kr(s,e=!1){let t=s[0].index!==null,n=new Set(Object.keys(s[0].attributes)),i=new Set(Object.keys(s[0].morphAttributes)),r={},o={},a=s[0].morphTargetsRelative,c=new Ve,l=0;for(let u=0;u<s.length;++u){let h=s[u],p=0;if(t!==(h.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let f in h.attributes){if(!n.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have compatible attributes; make sure "'+f+'" attribute exists among all geometries, or in none of them.'),null;r[f]===void 0&&(r[f]=[]),r[f].push(h.attributes[f]),p++}if(p!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of attributes."),null;if(a!==h.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let f in h.morphAttributes){if(!i.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+".  .morphAttributes must be consistent throughout all geometries."),null;o[f]===void 0&&(o[f]=[]),o[f].push(h.morphAttributes[f])}if(e){let f;if(t)f=h.index.count;else if(h.attributes.position!==void 0)f=h.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". The geometry must have either an index or a position attribute"),null;c.addGroup(l,f,u),l+=f}}if(t){let u=0,h=[];for(let p=0;p<s.length;++p){let f=s[p].index;for(let d=0;d<f.count;++d)h.push(f.getX(d)+u);u+=s[p].attributes.position.count}c.setIndex(h)}for(let u in r){let h=gc(r[u]);if(!h)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" attribute."),null;c.setAttribute(u,h)}for(let u in o){let h=o[u][0].length;if(h===0)break;c.morphAttributes=c.morphAttributes||{},c.morphAttributes[u]=[];for(let p=0;p<h;++p){let f=[];for(let m=0;m<o[u].length;++m)f.push(o[u][m][p]);let d=gc(f);if(!d)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" morphAttribute."),null;c.morphAttributes[u].push(d)}}return c}function gc(s){let e,t,n,i=-1,r=0;for(let l=0;l<s.length;++l){let u=s[l];if(e===void 0&&(e=u.array.constructor),e!==u.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=u.itemSize),t!==u.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=u.normalized),n!==u.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(i===-1&&(i=u.gpuType),i!==u.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=u.count*t}let o=new e(r),a=new De(o,t,n),c=0;for(let l=0;l<s.length;++l){let u=s[l];if(u.isInterleavedBufferAttribute){let h=c/t;for(let p=0,f=u.count;p<f;p++)for(let d=0;d<t;d++){let m=u.getComponent(p,d);a.setComponent(p+h,d,m)}}else o.set(u.array,c);c+=u.count*t}return i!==void 0&&(a.gpuType=i),a}var ji=new I;function St(s,e,t,n,i,r){let o=2*Math.PI*i/4,a=Math.max(r-2*i,0),c=Math.PI/4;ji.copy(e),ji[n]=0,ji.normalize();let l=.5*o/(o+a),u=1-ji.angleTo(s)/c;return Math.sign(ji[t])===1?u*l:a/(o+a)+l+l*(1-u)}var jr=class s extends ot{constructor(e=1,t=1,n=1,i=2,r=.1){let o=i*2+1;if(r=Math.min(e/2,t/2,n/2,r),super(1,1,1,o,o,o),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:n,segments:i,radius:r},o===1)return;let a=this.toNonIndexed();this.index=null,this.attributes.position=a.attributes.position,this.attributes.normal=a.attributes.normal,this.attributes.uv=a.attributes.uv;let c=new I,l=new I,u=new I(e,t,n).divideScalar(2).subScalar(r),h=this.attributes.position.array,p=this.attributes.normal.array,f=this.attributes.uv.array,d=h.length/6,m=new I,v=.5/o;for(let g=0,_=0;g<h.length;g+=3,_+=2)switch(c.fromArray(h,g),l.copy(c),l.x-=Math.sign(l.x)*v,l.y-=Math.sign(l.y)*v,l.z-=Math.sign(l.z)*v,l.normalize(),h[g+0]=u.x*Math.sign(c.x)+l.x*r,h[g+1]=u.y*Math.sign(c.y)+l.y*r,h[g+2]=u.z*Math.sign(c.z)+l.z*r,p[g+0]=l.x,p[g+1]=l.y,p[g+2]=l.z,Math.floor(g/d)){case 0:m.set(1,0,0),f[_+0]=St(m,l,"z","y",r,n),f[_+1]=1-St(m,l,"y","z",r,t);break;case 1:m.set(-1,0,0),f[_+0]=1-St(m,l,"z","y",r,n),f[_+1]=1-St(m,l,"y","z",r,t);break;case 2:m.set(0,1,0),f[_+0]=1-St(m,l,"x","z",r,e),f[_+1]=St(m,l,"z","x",r,n);break;case 3:m.set(0,-1,0),f[_+0]=1-St(m,l,"x","z",r,e),f[_+1]=1-St(m,l,"z","x",r,n);break;case 4:m.set(0,0,1),f[_+0]=1-St(m,l,"x","y",r,e),f[_+1]=1-St(m,l,"y","x",r,t);break;case 5:m.set(0,0,-1),f[_+0]=St(m,l,"x","y",r,e),f[_+1]=1-St(m,l,"y","x",r,t);break}}static fromJSON(e){return new s(e.width,e.height,e.depth,e.segments,e.radius)}};function _e(s,e,t,n,i,r,o,a){let c=new le(new ot(r,o,a),e);return c.position.set(t,n,i),s.add(c),c}function ui(s,e,t,n,i,r,o,a,c){let l=new le(new jr(r,o,a,1,c),e);return l.position.set(t,n,i),s.add(l),l}function Ro(s,e,t,n,i,r=i){let o=new I(...n).sub(new I(...t)),a=_e(s,e,(t[0]+n[0])/2,(t[1]+n[1])/2,(t[2]+n[2])/2,i,o.length(),r);return a.quaternion.setFromUnitVectors(new I(0,1,0),o.normalize()),a}function vc(s,e={}){s.updateMatrixWorld(!0);let t=new Map,n=new Set,i=new $e;i.name=s.name,s.traverse(r=>{if(r.name.startsWith("focus.")){let l=new Ut;l.name=r.name,r.getWorldPosition(l.position),i.add(l)}if(!(r instanceof le))return;let o=r.material,a=r.geometry.index&&!e.keepIndices?r.geometry.toNonIndexed():r.geometry.clone();a.applyMatrix4(r.matrixWorld),a.clearGroups();let c=o.userData.tile;if(c){let l=a.getAttribute("position"),u=a.getAttribute("normal"),h=a.getAttribute("uv");for(let p=0;p<l.count;p++){let f=Math.abs(u.getX(p)),d=Math.abs(u.getY(p)),m=Math.abs(u.getZ(p));d>f&&d>m?h.setXY(p,l.getX(p)/c[0],l.getZ(p)/c[1]):h.setXY(p,(f>m?l.getZ(p):l.getX(p))/c[0],l.getY(p)/c[1])}}t.has(o)||t.set(o,[]),t.get(o).push(a),n.add(r.geometry)});for(let[r,o]of t){let a=e.keepIndices?Td(o):Kr(o),c=new le(a,r);c.castShadow=!r.transparent,c.receiveShadow=!0,i.add(c),o.forEach(l=>l.dispose())}return n.forEach(r=>r.dispose()),i}function Td(s){if(!s.some(a=>a.index))return Kr(s);let e=s.reduce((a,c)=>a+c.attributes.position.count,0),t=s.reduce((a,c)=>a+(c.index?.count??c.attributes.position.count),0),n=e<=65535?new Uint16Array(t):new Uint32Array(t),i=0,r=0;for(let a of s){let c=a.index?.array,l=a.attributes.position.count;if(c)for(let u=0;u<c.length;u++)n[r++]=i+c[u];else for(let u=0;u<l;u++)n[r++]=i+u;i+=l,a.setIndex(null)}let o=Kr(s);return o.setIndex(new De(n,1)),o}var vt={cols:2,rows:3,samplesU:4,samplesV:3,margin:.065,tile:112,range:2.5},wt={cols:6,rows:8,samplesU:2,samplesV:2,margin:.11,tile:64,range:2.5,fullSphere:!0},Tt={size:1024,grid:16,gutter:4,range:4},xc=`
  float sheetReflectance(float cosine) {
    const float index=1.52;
    float inside=sqrt(1.-(1.-cosine*cosine)/(index*index));
    float perpendicular=(cosine-index*inside)/(cosine+index*inside);
    float parallel=(index*cosine-inside)/(index*cosine+inside);
    float s=perpendicular*perpendicular,p=parallel*parallel;
    return s/(1.+s)+p/(1.+p);
  }`,Ad=`
  uniform sampler2D upperRadiance;
  varying vec2 paneUV,paneCell;
  vec3 upperTile(vec2 probe,vec2 angle,float broad) {
    vec2 pixels=vec2(${wt.tile*2}.,${wt.tile}.);
    const vec2 grid=vec2(${wt.cols*wt.samplesU}.,${wt.rows*wt.samplesV}.);
    vec2 atlas=vec2(textureSize(upperRadiance,0));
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
    return ${wt.range}*mix(a,b,fract(p.x));
  }
  vec3 upperReflection(vec3 ray,float broad) {
    vec2 angle=.5+vec2(atan(-ray.z,-ray.x)/(2.*PI),asin(clamp(ray.y,-1.,1.))/PI);
    vec2 f=clamp((paneUV-${wt.margin})/${1-2*wt.margin},0.,1.);
    vec2 base=paneCell*2.;
    return mix(mix(upperTile(base,angle,broad),upperTile(base+vec2(1.,0.),angle,broad),f.x),
      mix(upperTile(base+vec2(0.,1.),angle,broad),upperTile(base+vec2(1.),angle,broad),f.x),f.y);
  }
  ${xc}
`,Ed=`
  uniform sampler2D westRadiance;
  varying vec2 paneUV, paneCell;
  vec3 readWestLight(vec2 probe, vec2 angle, float film) {
    const vec2 grid=vec2(${vt.cols*vt.samplesU}.,${vt.rows*vt.samplesV}.);
    const float pixels=${vt.tile}.;
    vec2 texel=clamp(angle*pixels,vec2(.5),vec2(pixels-.5))/pixels;
    return ${vt.range}*texture2D(westRadiance,
      (probe+texel+vec2(film*grid.x,0.))/vec2(grid.x*2.,grid.y)).rgb;
  }
  vec3 westReflection(vec3 ray, float film) {
    // Outward is -X, image right is -Z, up is +Y. Each tile covers 180\xB0.
    vec2 angle=.5+vec2(atan(-ray.z,max(.00001,-ray.x)),asin(clamp(ray.y,-1.,1.)))/PI;
    const vec2 count=vec2(${vt.samplesU}.,${vt.samplesV}.);
    vec2 pos=clamp((paneUV-${vt.margin})/${1-2*vt.margin},0.,1.)*(count-1.);
    vec2 lo=floor(pos),hi=min(lo+1.,count-1.),f=fract(pos),base=paneCell*count;
    vec3 lower=mix(readWestLight(base+lo,angle,film),readWestLight(base+vec2(hi.x,lo.y),angle,film),f.x);
    vec3 upper=mix(readWestLight(base+vec2(lo.x,hi.y),angle,film),readWestLight(base+hi,angle,film),f.x);
    return mix(lower,upper,f.y);
  }
  ${xc}
`;var Qr=12288;var es=[760,2160,2750],Io=[[155,102],[1390,105],[2760,116]];function Po(s,e,t,n){let i=X.smoothstep,r=.16+.72*i(s,.1,.9)+.075*Math.sin(e/485+.4),o=1-.63*i(t,2520,2930);if(n==="board")for(let[a,c]of Io){let l=a-c/2-t;if(l>=-c&&l<220){let u=112+72*s+20*Math.sin(e/170);o*=.13+.87*i(l,5,u)}}return X.clamp(r*o*(n==="stile"?.77:n==="rail"?.86:1),0,1)}var Uo=[{at:670,sign:1,lower:!0},{at:3381,sign:-1,lower:!1},{at:3619,sign:1,lower:!1},{at:6330,sign:-1,lower:!0}],Cd=`
  float rustOnTimber(vec3 mm,float pore){
    if(mm.z<25.||mm.z>148.)return 0.;
    float rust=0.;
    ${Uo.map(({at:s,sign:e,lower:t})=>`
    if(abs(mm.x-${s}.)<67.){
      float down=-1.;
      ${es.filter((n,i)=>t||i!==0).map(n=>`
      if(down<0. && mm.y<=${n-45}.)down=${n-45}.-mm.y;`).join("")}
      if(down>=0. && down<630.){
        float trail=(mm.x-${s}.)*${e}.+38.+2.3*sin(down/67.)+1.1*sin(down/24.+.4)+2.*(pore-.5);
        float t=down/630.;
        float fringe=exp(-pow(abs(trail)/(11.-5.*t),2.));
        float core=exp(-pow(abs(trail)/(3.6-1.8*t),2.));
        float second=exp(-pow(abs(trail-18.+2.*sin(down/93.))/3.5,2.));
        rust=(.50*fringe+.49*core+.35*second*(1.-smoothstep(.12,.58,t)))*(1.-smoothstep(.12,1.,t))*(.86+.18*pore);
      }
    }`).join("")}
    return clamp(rust,0.,1.);
  }
`;var Rd={left:ue.left-32,back:ue.head-32,spanX:ue.right-ue.left+64,spanZ:ue.workingToe-ue.head+64};var Id=65536,Ix=100*Id*257;function yc(s){let e=s.getAttribute("position"),t=s.getAttribute("normal"),n=new Float32Array(e.count*3);for(let i=0;i<e.count;i++){let r=e.getX(i),o=e.getY(i),a=e.getZ(i),c=t.getZ(i)>.3&&a>-170&&a<520&&r>-80&&r<7080,l=Math.abs(t.getX(i))>.3&&(Math.abs(r)<130||Math.abs(r-7e3)<130)&&a<130&&a>-9760,u=Math.exp(-Math.max(0,o-65)/740),h=c?3090:l?3200:0,p=h-o,f=c?350:221,d=c?425-r:-Pd-a,m=c?6575-r:-a,v=0;if(h&&p>0){let y=Math.hypot(f,p),M=Math.atan2(d,p)-p/y*Math.atan2(d,y);v=(Math.atan2(m,p)-p/y*Math.atan2(m,y)-M)/Math.PI}let g=1-Math.abs(t.getY(i)),_=u*g;n[3*i]=1+.145*_-v*.35,n[3*i+1]=1+.035*_-v*.43,n[3*i+2]=1-.105*_-v*.54}s.setAttribute("coastIndirect",new De(n,3))}var Pd=9500;function _c(){return Ud(s=>new fn(s),null,null)}function Ud(s,e,t){let n=(_,y,M=!1)=>s({color:_,roughness:y,map:e,bumpMap:e,bumpScale:1.05,vertexColors:M},M?"cedar":"plain"),i=n(14208186,.87);i.userData.tile=[420,550];let r=s({map:t,bumpMap:e,bumpScale:.68,roughness:.81},"paint"),o=n(12630182,.87),a=n(15326402,.79);o.userData.tile=[450,550];let c=n(8549477,.9);c.userData.tile=[450,550];let l=s({name:"Coast \xB7 launch ramp boards",map:e,bumpMap:e,bumpScale:.68,color:15327700,roughness:.94,vertexColors:!0},"deck");l.userData.coastBake="ramp-boards";let u=s({name:"Coast \xB7 slipway framing",color:8618359,map:e,bumpMap:e,bumpScale:.85,roughness:.94},"sillWood");u.userData.coastBake="wood";let h=s({name:"Coast \xB7 loose quartz and shell grit",vertexColors:!0,roughness:.94},"plain");h.userData.coastBake="strand";let p=n(14277076,.88,!0);p.name="Coast \xB7 split cedar siding";let f=s({name:"Coast \xB7 weathered window sill",map:e,bumpMap:e,bumpScale:.78,color:12432803,roughness:.82},"sillWood"),d=s({name:"Coast \xB7 lookout joinery",color:12629668,map:e,bumpMap:e,bumpScale:.82,roughness:.87},"lookout");d.userData.coastBake="lookout";let m=n(9797996,.88);m.name="Coast \xB7 inner timber";let v=s({name:"Coast \xB7 loft and lookout framing",map:e,bumpMap:e,bumpScale:.64,color:14272680,roughness:.94},"loft");v.userData.coastBake="loft";let g=s({name:"Coast \xB7 chimney brick and lime mortar",vertexColors:!0,roughness:.95},"brick");return g.userData.coastBake="masonry",a.name="Coast \xB7 window sash",r.name="Coast \xB7 painted boathouse doors",r.userData.coastBake="oxide",{ramp:l,rampFrame:u,grit:h,shake:p,sillWood:f,joinery:n(13615014,.87),lookout:d,sill:s({name:"Boat sill \xB7 wheel-polished oak",map:e,bumpMap:e,bumpScale:.75,color:13351587,roughness:.91,vertexColors:!0},"sill"),eaveWood:s({color:12893873,map:e,bumpMap:e,bumpScale:1.45,roughness:.92},"saltWood"),sash:a,trim:i,door:r,fascia:o,lining:c,substrate:s({color:5721667,roughness:.98}),stone:s({color:8617327,roughness:.97}),iron:s({name:"Coast \xB7 aged strap iron",color:4342076,roughness:.68,metalness:.61},"forged"),bolt:s({name:"Coast \xB7 iron fasteners",color:5722954,roughness:.56,metalness:.67},"forged"),pivot:s({name:"Coast \xB7 burnished pivot",color:8420979,roughness:.38,metalness:.81},"pivot"),westGlass:s({name:"Coast \xB7 west window glass",transparent:!0,depthWrite:!1},"westGlass"),upperGlass:s({name:"Coast \xB7 upper sash glass",side:Wr,transparent:!0,depthWrite:!1},"upperGlass"),loftWood:v,glass:s({color:15529201,roughness:.1,metalness:1,transparent:!0,opacity:.2,depthWrite:!1},"glass"),room:s({color:2435108,roughness:.95}),insideWood:m,roofEdge:s({color:6840666,roughness:.84}),brick:g}}function bc(s,e,t,n){let i=Math.max(1,Math.ceil((e.max.x-e.min.x)/t)),r=Math.max(1,Math.ceil((e.max.z-e.min.z)/t)),o=Array.from({length:i*r},()=>[]),a=g=>X.clamp(Math.floor((g-e.min.x)/t),0,i-1),c=g=>X.clamp(Math.floor((g-e.min.z)/t),0,r-1),l=s.getAttribute("position"),u=s.index,h=new I,p=new I,f=new I,d=new I;function m(g){h.fromBufferAttribute(l,u.getX(g)),p.fromBufferAttribute(l,u.getX(g+1)),f.fromBufferAttribute(l,u.getX(g+2))}for(let g=0;g<u.count;g+=3){if(m(g),(p.z-h.z)*(f.x-h.x)<=(p.x-h.x)*(f.z-h.z))continue;let _=a(Math.min(h.x,p.x,f.x)),y=a(Math.max(h.x,p.x,f.x)),M=c(Math.min(h.z,p.z,f.z)),x=c(Math.max(h.z,p.z,f.z));for(let b=M;b<=x;b++)for(let w=_;w<=y;w++)o[b*i+w].push(g)}let v=new Cn(new I,new I(0,-1,0));return(g,_,y)=>{v.origin.set(g,n,_);let M=-1/0;for(let x of o[c(_)*i+a(g)])m(x),v.intersectTriangle(h,p,f,!0,d)&&d.y>M&&(M=d.y,y&&Bt.getNormal(h,p,f,y));return M}}function Mc(s,e){let t=641931,n=()=>(t=Math.imul(t,1664525)+1013904223>>>0,t/4294967296),i=new I,r=X.smoothstep,o=[],a=[],c=[],l=new Ce,u=[11904398,12825755,12168858,13418149,8747112,13946042,10326394];function h(f,d,m,v){let g=.36+1.35*n()**1.8+(n()<.065?.88:0),_=.39+.54*n(),y=2*Math.PI*n(),M=Math.cos(y),x=Math.sin(y),b=5+Math.floor(n()*2),w=o.length/3;l.setHex(u[Math.floor(n()*u.length)]).multiplyScalar(.7+.27*n()),o.push(f+.18*g*M,d+g*(.32+.32*n()),m+.18*g*x),a.push(l.r,l.g,l.b);for(let S=0;S<b;S++){let T=2*Math.PI*(S+.21*n())/b,A=g*(.77+.31*n()),E=A*Math.cos(T),P=A*Math.sin(T)*_,R=M*E-x*P,C=x*E+M*P,U=d-(v.x*R+v.z*C)/v.y;o.push(f+R,U-.08*g,m+C);let D=.77+.23*n();a.push(l.r*D,l.g*D,l.b*D),c.push(w,w+1+(S+1)%b,w+1+S)}}for(let f of s){f.geometry.computeBoundingBox();let d=f.geometry.boundingBox,m=(d.min.x+d.max.x)/2<ue.division,v=Math.max((m?ue.workingToe:ue.shortRunJoint)-520,d.min.z),g=d.max.z-v;if(g<=0)continue;let _=bc(f.geometry,d,100,400),y=d.max.x-d.min.x,M=Math.ceil(y*g/86);for(let x=0;x<M;x++){let b=d.min.x+y*n(),w=v+g*n(),S=ac(b,w);if(S<2)continue;let T=zn(b,w),A=ct(w);if(!m&&(T<d.min.y-50||T>d.max.y+6||(A=_(b,w),!Number.isFinite(A))))continue;let E=A-T,R=Math.min(d.max.z-w,w-d.min.z)<15?49:34,C=r(S,2,21)*(1-r(E,6,R))*r(E,-6,1),U=Je(w),D=Math.abs(Math.abs((b-U.x)*U.normalScale)-gt/2);if(n()>C*(m?r(D,64,145):1))continue;let L=1+Math.floor(5*n()**1.6),z=3+11*n();for(let N=0;N<L;N++){let O=b+(n()-.5)*2*z,F=w+(n()-.5)*z,k=_(O,F,i);if(!Number.isFinite(k)||i.y<.65)continue;let V=k-zn(O,F);V<.2||V>R||h(O,k,F,i)}}}let p=new Ve().setIndex(c);return p.setAttribute("position",new ee(o,3)),p.setAttribute("color",new ee(a,3)),p.computeVertexNormals(),new le(p,e)}var Qi=[646,1260,1980,2700,3450,3550,4270,4990,5710,6400],Dd={4:{reach:-50,curl:-13,skew:18},5:{reach:59,curl:21,skew:-27},6:{reach:-95,curl:-19,skew:13},7:{reach:123,curl:17,skew:-29,check:{length:312,halfMouth:15,at:.66,lip:31}},8:{reach:46,curl:11,skew:23},9:{reach:-72,curl:-16,skew:-20,check:{length:162,halfMouth:10,at:.25,lip:-18}}},Ld={reach:31,curl:-19,skew:32,check:{length:222,halfMouth:13,at:.38,lip:14}},Fd={reach:-87,curl:-23,skew:-24},At=3680,ts=5710,Lo=1135,hi=ue.shortRunJoint-310,Nd=ue.shortRunJoint-108,Fo=hi+600,No=ue.shortRunJoint+115;function Do(s,e){let t=X.smoothstep,n=Math.max(0,(ts-s)/(ts-At)),i=.152*Math.max(0,Math.min(e,hi)-Lo)*X.clamp((Fo-e)/(Fo-hi),0,1),r=t(s,3690,4230)*(1-t(s,4510,5410)),o=54*t(e,ue.shortRunJoint-48,No)*(1-.56*t(e,No,ue.otherToe));return i*n**1.3+r*o}function Sc(s){let e=new $e,t=481902,n=()=>(t=Math.imul(t,1664525)+1013904223>>>0,t/4294967296),i=new $t([[0,-1],[4.45,-1],[4.88,-.35],[4.86,.08],[4.1,.68],[2,.97],[0,1]].map(([S,T])=>new Y(S,T)),14),r=[],o=new Hi(new I,new I(0,-1,0)),a=new I(0,1,0),{left:c,division:l,right:u,head:h,landingEnd:p,workingToe:f,shortRunJoint:d,otherToe:m}=ue;function v(S,T,A,E,P,R){let C=S-(R?.reach??0),U=E-A,D=n(),L=.71+.33*n(),z=.8+3.4*n(),N=n()*5,O=n()*7,F=n()*Math.PI*2,k=47+6*n(),V=n()<.4?20+91*n():0,j=.24+.49*n(),Q=1.9+3.2*n(),ce=n()<.6,ne=G=>{let q=Math.sin(A*.57+S*.078+G*71.31)*4711.81;return q-Math.floor(q)},se=X.smoothstep((A+E)/2,p-60,p+510),re=S>=l&&A>=p,Fe=re&&S<l+80,Ge=re?Qi.filter(G=>G>l).map(G=>G===3550?At:G):Qi,be=2+10*ne(104)**1.6,Le=(ne(108)-.5)*22,B=((A+E)/2-hi-18)/105,H=Math.exp(-B*B),W=3+6*ne(114)+H*26,K=.55+.88*ne(33),J=re?se*(-7+16*ne(124)):0,oe=(A+E)/2,ie=(G,q)=>Math.exp(-Math.pow((oe-G)/q,2)),xe=!re&&A>p?31*ie(2530,104)+23*ie(3270,115):0,te=R?.check,ve=te?.length??(P?290+155*ne(5):V),ye=te?.at??(P?.17+.12*ne(7):j),Ne=(te?.halfMouth??(P?6+5*ne(2):Q))/U,Xe=te?!0:P?P<0:ce,Ie=[C,T].map((G,q)=>{let me=Math.min(Math.abs(G-c),Math.abs(G-u))<45,fe=Math.abs(G-l)<45;return{loss:me?.42+.78*ne(q+92):fe?.13+.49*ne(q+92)**2:.06+.16*ne(q+92),retreat:6+49*ne(q+4)**1.5,corner:ne(q+64)>.5?1:0,peak:.26+.53*ne(q+18),twist:(ne(q+28)-.46)*34,cup:3+8*ne(q+24),wet:.24+.76*ne(q+12)}}),ae=[0,3/U,.11,.25,.42,.56,.72,.84,.94,1-3/U,1,...Ie.map(G=>G.peak)];ve&&ae.push(ye-Ne,ye,ye+Ne),te&&ae.push(ye-.43*Ne,ye+.39*Ne,ye-1.6/U,ye+1.6/U),ae.sort((G,q)=>G-q);let we=Je((A+E)/2),Te=new Set([C,T]);if(R)for(let G of[5,12])Te.add(C+G);if(te)for(let G of[35,89,149,216])Te.add(C+te.length+G);for(let G of[18,44,82,145,225,350,ve])G>0&&G<(T-C)/2&&(Te.add(C+G),Te.add(T-G));for(let G=C+230;G<T;G+=230)Te.add(G);if(re)for(let G of[At-45,At,At+48,4270,4990,ts])G>C&&G<T&&Te.add(G);for(let G of[-1,1])for(let q of[-216,-146,-74,0,74,146,216]){let me=we.x+G*gt/(2*we.normalScale)+q;me>C&&me<T&&Te.add(me)}let Ee=[...Te].sort((G,q)=>G-q);function qe(G,q){let me=Je(q),fe=Math.abs(Math.abs((G-me.x)*me.normalScale)-gt/2);return Math.exp(-((fe/(79+8*D))**2))}let he=X.smoothstep,Me=G=>1-he(G-C,ve-32,ve+214),ke=G=>1.9*Math.sin((G-C)/73+F)+.8*Math.sin((G-C)/31-.4*F);function Ke(G,q){let me=G-C<T-G,fe=Ie[me?0:1],Pe=Math.max(0,Math.min(G-C,T-G)),Se=1-he(Pe,0,260),We=1-he(Pe,0,465),Ue=1-he(Math.abs(q-fe.corner),.012,.39),Ae=1-he(Math.abs(q-fe.peak),.015,.26),Et=Fe&&me?se*Se*(6+35*ne(115))*(.21+.79*Ue+.23*Ae):0,vn=se*Se*fe.loss*(fe.retreat*(.23+.77*Ue)+24*Ae+4*(1+Math.sin(q*36+F)))+Et,xn=Math.max(0,1-Math.abs(q-ye)/Ne),Nt=ve*(te?xn**(q<ye?1.35:.71):xn),yn=1-he(q,ye-Ne,ye+Ne),pi=te&&me?Se*.25*te.length*yn:0,kt=me===Xe?Nt*(1-he(Pe,0,2*ve+195)):0,Vn=te?.lip??(P?21+12*ne(47):0),nr=me===Xe?(1-he(Pe,0,ve+78))*yn*Vn:0,_n=me&&R?Se*R.skew*(q-.5):0,Ct=se*fe.wet*(.64*We+.36*Se*(Ue+Ae)),mi=se*(Se*fe.twist*(q-.4)+We*fe.cup*(2*q-1)**2)+nr;return{inset:(me?1:-1)*(vn+kt)+_n+pi,lift:mi,finish:Ct}}function je(G,q,me){let fe=(G-C)/(T-C),Pe=Ke(G,q),Se=G-C,We=R?(1-he(Math.abs(q-Ie[0].corner),.04,.54))*(.55+.45*ne(67)):0,Ue=R&&me?(3+13*We)*(1-he(Se,0,71)):0,Ae=G+Pe.inset+Ue,Et=se*(1-he(Math.min(q,1-q),0,.25))*(q<.5?1:-1)*(1+4*D+3.6*Math.sin(F+G/146)+2.1*Math.sin(G/53+.4))*he(Math.abs(Ae-we.x),770,1340),vn=te?Me(Ae):0,xn=te?ke(Ae):0,Nt=A+q*U+1.1*Math.sin(F+2.8*fe)+.8*(2*q-1)*Math.sin(F+6.2*fe)+Et+vn*xn*(1-he(Math.abs((q-ye)*U),9,32)),yn=q===0||q===1,pi=R?(2.5+7.5*We)*(1-he(Se,0,15)):0,kt=Nt-(A+U*ye+vn*xn),Vn=vn*(1-he(Math.abs(kt),.65,5.2))*3.8,nr=me?k+J-(yn?1.7:0):(yn?3.2:0)+pi+Vn,_n=he(Math.abs((Ae-we.x)*we.normalScale),gt/2+60,gt/2+380),Ct=1/0;for(let Lc of Ge)Ct=Math.min(Ct,Math.abs(Ae-Lc));let mi=se*(.5+4.9*D)*he(Ct,40,310),Ec=ct(Nt)-1.8+D*3.6+z*(2*q-1)**2+1.6*Math.sin((Ae-C)/760+F)-5.8*qe(Ae,Nt),Zo=Fe?.6+.4*he(Ae,C+68,At):1,Cc=se*he(Ae,2930,3350)*he(Ct,10,158)*Zo*(be*(2*q-1)**2+Le*(q-.5)),Rc=Fe?W*he(Nt,1360,2130)*(1-he(Ae,C+15,At-18))*(.62+.38*(ne(117)>.5?q:1-q)):0,Ic=R?R.curl*(1-he(Ae,C,At-9))*(.42+.58*(R.skew>0?q:1-q)):0,Pc=re?Do(Ae,Nt):0,Uc=he(Math.abs(Math.abs((Ae-we.x)*we.normalScale)-gt/2),94,253),Dc=xe*Uc*he(Ct,9,160)*(.28+.72*he(Ae,1350,3220))*he(q,.38,.94);return[Ae,Ec+Pc+J+Rc+Ic+Dc+_n*(Pe.lift*Zo*he(Ct,8,82)-mi+Cc)-nr,Nt]}let xt=[],rt=[],Ho=[],ss=[],Wo=[],Xo=[],os=[];function qo(G,q,me){let[fe,Pe,Se]=G,We=X.clamp((Se-A)/U,0,1),Ue=Ke(fe,We).finish,Ae=Je(Se),Et=Math.sign(fe-Ae.x),vn=(fe-Ae.x)*Ae.normalScale-Et*gt/2,xn=(19*Math.sin(Se/545)+14*Math.sin(Se/274+Et))*he(Se,h,p+600),Nt=99+31*D+11*Math.sin(Se/893+Et),yn=q?Math.exp(-(((vn-xn)/Nt)**2)):0,pi=he(Math.min(We,1-We)*U,0,20),kt=yn*(.55+.45*pi)*(.71+.29*ne(63));xt.push(...G);let Vn=Pe-ct(Se)-(re?Do(fe,Se)+J:0);me==="sawn"?rt.push(N+(Se-A)/440,O+Vn/345):rt.push(N+(Se-A+(q?0:Vn))/455,O+(fe-C)/685);let _n=L*K*(me==="sawn"?.78:1)*(1+.38*kt)+.17*kt;Ho.push(_n*(1.035-.057*K+.055*kt),_n*(.97+.035*D),_n*(.895+.089*K+.03*D-.047*kt)),ss.push(kt);let Ct=q&&te?Me(fe):0,mi=q&&te?Se-(A+U*ye+Ct*ke(fe)):0;Xo.push(Math.min(1,(me==="split"?Ue*.64:Ue)+(me==="sawn"?.24:0)),ne(17),mi,Ct),Wo.push(me==="split"?-3:me==="sawn"?-2:q?Math.max(0,Math.min(Se-A,E-Se)):-1)}function di(G,q,me,fe,Pe){let Se=ss.length;for(let We=0;We<G.length;We++){if(qo(G[We],me,Pe),qo(q[We],me,Pe),We===0)continue;let Ue=Se+2*(We-1);fe?os.push(Ue,Ue+2,Ue+1,Ue+1,Ue+2,Ue+3):os.push(Ue,Ue+1,Ue+2,Ue+1,Ue+3,Ue+2)}}for(let G=1;G<ae.length;G++){let q=ae[G-1],me=ae[G];di(Ee.map(fe=>je(fe,q,!1)),Ee.map(fe=>je(fe,me,!1)),!0,!1),di(Ee.map(fe=>je(fe,q,!0)),Ee.map(fe=>je(fe,me,!0)),!1,!0)}for(let G of[0,1])di(Ee.map(q=>je(q,G,!0)),Ee.map(q=>je(q,G,!1)),!1,G===1);for(let G of[C,T]){let q=ae.map(Pe=>je(G,Pe,!0)),me=ae.map(Pe=>je(G,Pe,!1));if(!te||G!==C){di(q,me,!1,G===C,"sawn");continue}let fe=[0,ae.indexOf(ye-Ne),ae.indexOf(ye),ae.indexOf(ye+Ne),ae.length-1];for(let Pe=1;Pe<fe.length;Pe++){let Se=fe[Pe-1],We=fe[Pe]+1;di(q.slice(Se,We),me.slice(Se,We),!1,!0,Pe===2||Pe===3?"split":"sawn")}}let tn=new Ve().setIndex(os);tn.setAttribute("position",new ee(xt,3)),tn.setAttribute("uv",new ee(rt,2)),tn.setAttribute("color",new ee(Ho,3)),tn.setAttribute("wheelPolish",new ee(ss,1)),tn.setAttribute("plankEdgeMm",new ee(Wo,1)),tn.setAttribute("deckAge",new ee(Xo,4)),tn.computeVertexNormals();let Yo=new le(tn,s.ramp);e.add(Yo);for(let G of Ge){if(G<C-18||G>T+18)continue;let q=X.clamp(G,C+27,T-27),me=G===Qi[0]||Fe&&G===At||G-C<140||T-G<140;for(let fe of me?[.23,.76]:[n()>.5?.28:.7]){let Pe=q+(n()-.5)*13,Se=re?Math.min(A+U*fe,m-59):A+U*fe;if(te&&Pe<C+te.length+70){let Ae=A+U*ye+Me(Pe)*ke(Pe),Et=te.halfMouth+14;Math.abs(Se-Ae)<Et&&(Se=X.clamp(Ae+(Se<Ae?-Et:Et),A+14,E-14))}let We=n()*Math.PI;o.ray.origin.set(Pe,300,Se);let Ue=o.intersectObject(Yo)[0];if(Ue?.face){let Ae=new le(i,s.bolt);Ae.quaternion.setFromUnitVectors(a,Ue.face.normal),Ae.rotateY(We),Ae.position.copy(Ue.point).addScaledVector(Ue.face.normal,-.72),r.push(Ue.point),e.add(Ae)}}}}function g(S,T,A,E,P,R){let C=Array.from({length:A},()=>.8+.4*n());!R&&E>l&&(C[2]*=.74,C[5]*=1.24,C[6]*=.65,C[8]*=1.32);let U=C.reduce((L,z)=>L+z),D=S;for(let L=0;L<A;L++){let z=D+(T-S)*C[L]/U,N=2.4+n()*2.7,O=[E+(n()-.5)*18,P+(n()-.5)*16];R?O.splice(1,0,[2700,4270,3450,2700][L]):(L===7||L===14)&&O.splice(1,0,E<l?1980:4990);for(let F=1;F<O.length;F++){let k=E<l,V=R?0:k&&L===6&&F===O.length-1?1:k&&L===13&&F===1||!k&&L===3&&F===1?-1:0;v(O[F-1]+3,O[F]-3,D+N,z-N,V,!k&&!R&&F===1?Dd[L]:void 0)}D=z}}g(h,p,4,c,u,!0),g(p,f,20,c,l-9,!1),g(p,d,10,l+9,u,!1),v(l+12,u-56,d+5,d+198,0,Ld),v(l+12,u-134,d+207,m-3,0,Fd),s.ramp.userData.nailSeats=r;let _=e.children.filter(S=>S instanceof le&&S.material===s.ramp);e.add(Mc(_,s.grit));function y(S,T,A,E,P,R,C=1){let U=new ot(E,2,A-T,C,1,1),{position:D,normal:L,uv:z}=U.attributes,N=E>A-T,O=new Float32Array(D.count);for(let F=0;F<D.count;F++){let k=S+D.getX(F),V=(T+A)/2+D.getZ(F),j=D.getY(F)>0?R(k,V):P(k,V),Q=N?k:V,ce=N?V:k,ne=Math.abs(N?L.getX(F):L.getZ(F))>.5,se=j-R(k,V),re=Math.abs(L.getY(F))>.5?ce:se;z.setXY(F,(ne?ce:re)/435+.32,(ne?se:Q)/545+.27),O[F]=ne?1:0,D.setXYZ(F,k,j,V)}U.setAttribute("cutEnd",new De(O,1)),U.computeVertexNormals(),e.add(new le(U,s.rampFrame))}let M=(S,T)=>ct(T)+Do(S,T);for(let S of Qi){let T=S<l?f-14:m-63;for(let[A,E]of[[h,p],[p,T]]){if(A===p&&S>l&&S<ts){let U=S===3550?At:S,D=[A,Lo,hi,d-48,No,Fo,E];for(let L=1;L<D.length;L++)y(U,D[L-1],D[L],104,(z,N)=>M(z,N)-153,(z,N)=>M(z,N)-50);continue}if(S===Qi[0]){y(S,A,E,112,(U,D)=>ct(D)-160,(U,D)=>ct(D)-50);continue}let P=ct(A),R=ct(E),C=_e(e,s.lining,S,(P+R)/2-99,(A+E)/2,104,106,Math.hypot(E-A,R-P));C.rotation.x=Math.atan2(P-R,E-A)}}let x=At-55,b=6455,w=b-x;y((x+b)/2,Nd,d-44,w,(S,T)=>M(S,T)-130,(S,T)=>M(S,T)-50,24);for(let[S,T,A]of[[c,l,f],[l,u,m]])for(let E of A===f?[465,1490,2550,A-420]:[465,1420,hi,A-135])if(_e(e,s.lining,(S+T)/2,ct(E)-198,E,T-S-46,94,134),S===l&&E>Lo)for(let P of[At,4270,4990])y(P,E-58,E+58,137,()=>ct(E)-152,(R,C)=>M(R,C)-152);return e}function mn(s,e,t,n,i,r,o,a,c,l={}){let u=r>o,h=Math.max(r,o),p=l.exposure??.84,f=l.rake??0,d=R=>{let C=Math.sin(c*76.31+R*113.7)*9754.53;return C-Math.floor(C)},m=X.smoothstep,v=d(1)*6.28,g=Math.min(64,Math.max(9,Math.ceil(h/28))),_=new ot(r,o,a,u?g:8,u?8:g,2),y=_.attributes.position,M=_.attributes.normal,x=_.attributes.uv,b=new Float32Array(y.count*4),w=new Float32Array(y.count*4),S=u?[[-r/2+Math.min(.16*r,21+d(2)*23),o*(d(3)*.25-.08)],[r/2-Math.min(.19*r,24+d(4)*17),o*(d(5)*.2-.09)]]:[[r*(d(2)*.24-.12),-o/2+Math.min(.2*o,37+d(3)*44)],[r*(d(4)*.23-.1),o/2-Math.min(.18*o,57+d(5)*30)]],T=Array.from({length:5},(R,C)=>({at:(d(13+C)-.5)*h,span:20+74*d(27+C),cut:1.8+7.6*d(44+C)**2,side:d(68+C)<.43?1:-1})),A=[0,.023,.09,.28,.5,.73,.91,.977,1];function E(R,C,U){let D=u?C:R,L=u?R:C,z=(u?o:r)/2,N=z-Math.abs(D),O=h/2-Math.abs(L),F=X.clamp(U/a+.5,0,1),k=0;for(let B of T){if(D*B.side<0)continue;let H=Math.abs((L-B.at)/B.span),W=.79+.21*Math.sin(L/6.3+v)*Math.sin(L/3.8);k+=B.cut*(1-m(H,0,1))*W}let V=p*(1-m(N,0,z*.31))*k,j=D-Math.sign(D)*V*F,Q=p*(1-m(O,0,12))*(1+.9*Math.sin(D/5.7+v)),ce=!u&&r>50&&d(70)>.24?1-m(C+o/2,4,70+88*d(3)):0,ne=r*(d(46)>.5?.23:-.22)+2.2*Math.sin((C+o/2)/42+v),se=ce*(1-m(Math.abs(D-ne),.3,6.5))*F,re=L-Math.sign(L)*Q+se*9*(1-m(C+o/2,0,26)),Fe=u?re:j,Ge=u?j:re,be=2.6*(1-m(Math.min(O,N),0,3.1)),Le=U+Ge*f-F*(be+1.4*V)-6*se;return l.mitre&&(Fe+=2*R/r*(Le-a/2)*Math.tan(Math.PI/8)),{px:Fe,py:Ge,pz:Le,rim:N,end:O,front:F,recession:V}}for(let R=0;R<y.count;R++){let C=y.getX(R),U=y.getY(R);u?U=(A[Math.round(8*(U/o+.5))]-.5)*o:C=(A[Math.round(8*(C/r+.5))]-.5)*r;let D=y.getZ(R),L=E(C,U,D),z=u?U:C,N=u?C:U,O=Math.abs(u?M.getX(R):M.getY(R))>.8;x.setXY(R,d(80)*4+(z+(O?0:a/2-D))/435,d(81)*4+(O?D:N)/545),b.set([L.end,L.rim,p,O?-1:L.front],4*R),w.set(l.nails===!1?[0,-999,0,-999]:[C-S[0][0],S[0][1]-U,C-S[1][0],S[1][1]-U],4*R),y.setXYZ(R,L.px,L.py,L.pz)}_.setAttribute("lookoutAge",new De(b,4)),_.setAttribute("lookoutNails",new De(w,4)),_.computeVertexNormals();let P=new le(_,e.lookout);if(P.position.set(t,n,i),s.add(P),l.nails!==!1)for(let[R,C]of S){let U=E(R,C,a/2),D=new le(new un(4.4,5.2,2.6,10),e.bolt);D.rotation.x=Math.PI/2+Math.atan(f),D.position.set(t+U.px,n+U.py,i+U.pz+.3),s.add(D)}return P}function Oo(s,e,t,n,i,r,o,a){let c=n-t,l=r-i,u=Math.hypot(c,l),h=a?1:-1,p=l>0?[0,.36,.689,1]:[0,.274,.625,1];for(let f=1;f<p.length;f++){let d=p[f-1],m=p[f],v=(d+m)/2,g=new $e;g.matrixAutoUpdate=!1,g.matrix.set(h*c/u,0,0,t+v*c,h*l/u,1,0,i+v*l-46,0,0,h,o,0,0,0,1),s.add(g);let _=(l>0?208:484)+(a?0:161)+f*23;if(mn(g,e,0,0,0,(m-d)*u-1.3,92,52,_,{exposure:1.12}),f<p.length-1){let y=h*((m-d)*u/2);_e(g,e.lining,y,0,-24,100,82,20)}}}var ns=X.lerp,er=X.smoothstep,tr=s=>{let e=Math.sin(s*77.419+8.31)*36173.71;return e-Math.floor(e)},Bd=new Ce(9985865),Od=new Ce(7950402),kd=new Ce(9077622),Bo=new Ce(.037,.032,.03);function ko(s,e,t,n,i,r){let l=r*75,u=i+l+53,h=r*123;function p(d,m,v,g,_,y,M=!1){let x=++h,b=tr(x),S=ui(s,e.brick,d,m,v,g,_,y,M?1.2:2.1+3.1*b).geometry,T=S.attributes.position,A=new Float32Array(3*T.count),E=new Float32Array(4*T.count),P=M?kd:Bd.clone().lerp(Od,.16+.5*b).multiplyScalar(.83+.35*tr(x+41)),R=[tr(x+22)>.5?1:-1,tr(x+34)>.28?1:-1,tr(x+9)>.5?1:-1];for(let C=0;C<T.count;C++){let U=T.getX(C),D=T.getY(C),L=T.getZ(C),z=M?0:er(b,.56,.98)*(1-er(Math.hypot(R[0]*g/2-U,R[1]*_/2-D,R[2]*y/2-L),0,24));U-=R[0]*z*4.3,D-=R[1]*z*3.5,L-=R[2]*z*2.8,T.setXYZ(C,U,D,L);let N=U+d-t,O=L+v-n,F=u-m-D,k=.5+.5*Math.sin(N*.009+O*.005+r),V=(1-er(Math.abs(N),150,193))*(1-er(Math.abs(O),178,234)),j=Math.max((1-er(F,5,148+170*k))*(.43+.39*k),V*.93);A.set([ns(P.r,Bo.r,j),ns(P.g,Bo.g,j),ns(P.b,Bo.b,j)],3*C),E.set([N,F,O,M?-1:b],4*C)}S.computeVertexNormals(),S.setAttribute("color",new De(A,3)),S.setAttribute("brickSite",new De(E,4))}let f=l-300;p(t,i+f/2,n,464,f,552,!0);for(let d=0;d<r;d++){let m=i+75*(d+.5),v=d>=r-3?ns(12,26,(d-r+3)/2):0,g=476+v*2,_=564+v*2;for(let y of[-1,1]){d>=r-4&&(p(t,m,n+y*(_/2-48),g-13,75,82,!0),p(t+y*(g/2-48),m,n,82,75,_-173,!0));let M=d%2?[g*.25,g*.5,g*.25]:[g*.5,g*.5],x=-g/2;for(let S of M)p(t+x+S/2,m,n+y*(_/2-41),S-7,68,82),x+=S;let b=d%2?2:3,w=(_-164)/b;for(let S=0;S<b;S++)p(t+y*(g/2-39),m,n+(S+.5-b/2)*w,78,68,w-7)}}for(let d of[-1,1]){for(let m of[-1,1])p(t+m*566/4,u-26.5,n+d*(564/2-20),566/2-3.8,53,125);p(t+d*(476/2-16),u-26.5,n,119,53,398)}}function fi(s,e,t,n,i){let r=Math.abs(Math.round(s/101)+Math.round(t/53))%4;return[[s,e,t*.67,n,1,r,i]]}var He=7e3,Oe=9500,Ft=3500,it=7e3,Qt=215;function is(s){return()=>(s=Math.imul(1664525,s)+1013904223>>>0,s/4294967296)}var Vo=class{positions=[];texcoords=[];tones=[];weathering=[];drainage=[];patina=[];sections=[];indices=[];footings=[];random=is(1897);plane(e,t,n,i,r,o={}){let a=this.random,c=o.course??148,[l,u]=o.gable??[0,0],h=t[1]*n[2]-t[2]*n[1],p=t[2]*n[0]-t[0]*n[2],f=t[0]*n[1]-t[1]*n[0],d=3490+.39*e[0]-.73*e[2]+h*910,m=980+.27*e[2]+e[1]+f*731,v=p>.38?.49:h<-.4?.99:.84,g,_=(x,b,w,S,T,A,E,P,R,C=0)=>{this.positions.push(e[0]+x*t[0]+b*n[0]+w*h,e[1]+x*t[1]+b*n[1]+w*p,e[2]+x*t[2]+b*n[2]+w*f),this.texcoords.push(S,T),this.tones.push(A*(1+E),A,A*(1-E)),this.weathering.push(P,R,g?.[4]??0,e[1]+x*t[1]+b*n[1]+w*p+1e4);let U=g?.[6]??0;this.sections.push(C,g?.[5]===void 0?0:1+g[5],g?Math.round(255*U/g[2]):0);let D=o.backgroundPatina??1;if(D<1){let L=1-X.smoothstep(b,140,720),z=g?(1-X.smoothstep(Math.abs(x-g[0])/g[2],.5,1.4))*(1-X.smoothstep(Math.abs(b-g[1])/g[3],.06,1)):0;D+=(1-D)*Math.max(.67*L,.58*z)}this.patina.push((x+d)/Qr,(b+m)/Qr,D*v*(C>0?.76:1)),g?this.drainage.push(x-g[0],g[1]-b,g[2],g[3]):this.drainage.push(0,0,1,1)},y=(x,b,w,S)=>this.indices.push(x,b,w,x,w,S),M=(x,b,w,S)=>{if(w<9||S<8)return;g=void 0;let T=1/0;for(let Ie of o.runoff??[]){let[ae,we,Te,Ee]=Ie;if(b>we+14||b+S<we-Ee||x>ae+Te*1.8||x+w<ae-Te*1.8)continue;let qe=Math.abs(x+w*.5-ae)/Te;qe<T&&(T=qe,g=Ie)}let A=o.close?.(x,b)??!1,E=A?8:2,P=A?[0,.025,.16,.53,.86,1]:[0,.12,.6,1],R=E+1,C=a()*3,U=a()*3,D=p>.38,L=.53+.21*Math.sin(x/710+.51*Math.sin(b/920))+.11*Math.cos(b/740-x/1390),z=X.clamp(L+.47*(a()-.5),0,1),N=(o.tone??1)*(.86+.1*(L-.5)+(o.pieceVariation??.3)*(a()-.5)),O=.11*(.64-z)+.045*(a()-.5),F=(a()-.5)*7,k=(D?7:5.5)+(D?10:16)*a()**1.65,V=(a()-.22)*8.1,j=(a()-.5)*6.3,Q=(a()-.5)*6,ce=(a()-.5)*(D?16:8),ne=(a()-.5)*8,se=a()<.12?1+Math.floor(a()*(E-1)):-1,re=.78+.49*a(),Fe=(a()-.5)*.17,Ge=1.1+a()*2.7,be=2+a()*4.5,Le=Array.from({length:R},(Ie,ae)=>{let we=ae/E;return ce+(we-.5)*ne+Math.sin(Math.PI*we)*j+(ae===se?be:0)+(a()-.5)*1.6}),B=is(Math.imul(Math.round(x),1597)^Math.imul(Math.round(b),8171)^Math.round(e[2])),H=Math.abs(p)<.05&&n[1]>.99&&S>=20,W=x+w*.5,K=this.positions.length/3,J=e[1]+b>2790,oe=A&&w>77&&S>66&&B()<(J?.065:.42),ie=oe?2+Math.floor(B()*(E-3)):-1,xe=1.7+6.4*B()**1.4,te=(15+54*B())/S,ve=(B()-.5)*9,ye=(B()-.47)*3.4;if(oe&&(P.push(te*.55,te),P.sort((Ie,ae)=>Ie-ae)),A&&!J&&B()<.23){let Ie=B()<.5?0:E;Le[Ie]+=4+11*B()}let Ne=(Ie,ae,we=0)=>{let Te=Ie/E,qe=we!==0&&Ie===ie&&ae<te?1-ae/te:0,he=x+w*Te+ae*F+qe*(ve*(1-qe)+we*xe*(.3+.7*qe)*.5),Me=b+S*ae+Le[Ie]*(1-ae),ke=l-e[1]+(u-l)*Math.min(he,i-he)/(i*.5),Ke=o.shed?X.lerp(o.shed[0],o.shed[1],he/i)-e[1]:1/0,je=Math.min(Me,o.gable?ke-12:1/0,Ke),xt=k+V*(2*Te-1)**2+Q*(Te-.5),rt=2.5+(1-ae)*xt-(1-X.smoothstep(ae*S,0,3))*Ge*.36+qe*we*ye;return{x:he,y:je,z:rt,q:Te}},Xe=(Ie,ae,we)=>{let Te=this.positions.length/3,Ee=ae-Ie+1;for(let Me of P)for(let ke=Ie;ke<=ae;ke++){let{x:Ke,y:je,z:xt}=Ne(ke,Me,we);_(Ke,je,xt,C+(Ke-x-Me*F+Fe*Me*S)*re/435,U+Me*S/545,N,O,Me*S,z)}for(let Me=0;Me<P.length-1;Me++)for(let ke=0;ke<Ee-1;ke++){let Ke=Te+Me*Ee+ke;y(Ke,Ke+1,Ke+Ee+1,Ke+Ee)}let qe=this.positions.length/3;for(let Me=Ie;Me<=ae;Me++){let{x:ke,y:Ke,z:je}=Ne(Me,0,we),xt=C+(ke-x)*re/435;_(ke,Ke,je,xt,U,N*.94,O,0,z*.46,1),_(ke,Ke+1.3,1,xt,U-je/545,N*.88,O,0,z*.46,1)}for(let Me=0;Me<Ee-1;Me++)y(qe+2*Me,qe+2*Me+1,qe+2*Me+3,qe+2*Me+2);if(!oe)return;let he=this.positions.length/3;for(let Me of P.filter(ke=>ke<=te)){let{x:ke,y:Ke,z:je}=Ne(ie,Me,we),xt=C+(ke-x)*re/435;_(ke,Ke,je,xt,U+Me*S/545,N*.8,O+.045,Me*S,z*.28,2),_(ke,Ke+(1-Me/te)*1.3,1,xt+(je-1)/435,U+Me*S/545,N*.7,O+.045,Me*S,z*.28,2);let rt=this.positions.length/3-4;rt<he||(we<0?y(rt,rt+1,rt+3,rt+2):y(rt,rt+2,rt+3,rt+1))}};if(oe){Xe(0,ie,-1),Xe(ie,E,1);let Ie=this.positions.length/3;for(let ae of P.filter(we=>we<=te)){let we=Ne(ie,ae,-1),Te=Ne(ie,ae,1);for(let qe of[we.x-1,Te.x+1])_(qe,we.y+.5,.65,C+(qe-x)/435,U+ae*S/545+.32,N*.67,O,ae*S,z*.18,3);let Ee=this.positions.length/3-4;Ee>=Ie&&y(Ee,Ee+1,Ee+3,Ee+2)}}else Xe(0,E,0);if(A)for(let Ie of[0,E]){let ae=Ne(Ie,0),we=Ne(Ie,1),Te=this.positions.length/3;for(let Ee of[ae,we])_(Ee.x,Ee.y,Ee.z,C+Ie*w*re/(E*435),U+(Ee.y-b)/545,N*.9,O,240,z*.6),_(Ee.x,Ee.y,0,C+Ie*w*re/(E*435)+.015,U+(Ee.y-b)/545,N*.84,O,240,z*.6);Ie===0?y(Te,Te+2,Te+3,Te+1):y(Te,Te+1,Te+3,Te+2)}H&&e[1]+b<880&&this.footings.push({x:e[0]+W*t[0],z:e[2]+W*t[2],start:K,end:this.positions.length/3})};for(let x=0,b=0;x<r;x+=c,b++){let w=Math.min(r,x+c+14),S=o.gable?Math.max(0,(x+e[1]-l)*i/(2*(u-l))):0,T=o.shed?Math.max(0,i*(x+e[1]-o.shed[0])/(o.shed[1]-o.shed[0])):S,A=i-S,E=(o.openings??[]).filter(([,R,,C])=>x<C&&w>R),P=T-(b%2?83:0)-a()*46;for(;P<A;){let R=P+122+a()*122,C=[[Math.max(T,P)+1.2,x,Math.min(A,R)-1.3,w]];for(let[U,D,L,z]of E)C=C.flatMap(([N,O,F,k])=>{if(F<=U||N>=L||O>=z||k<=D)return[[N,O,F,k]];let V=[];return N<U&&V.push([N,O,U,k]),F>L&&V.push([L,O,F,k]),O<D&&V.push([Math.max(N,U),O,Math.min(F,L),D]),k>z&&V.push([Math.max(N,U),z,Math.min(F,L),k]),V});for(let[U,D,L,z]of C)M(U,D,L-U,z-D);P=R}}}geometry(){for(let t of this.footings){let n=zn(t.x,t.z);for(let i=t.start;i<t.end;i++)this.weathering[4*i+3]=this.positions[3*i+1]-n}let e=new Ve;return e.setAttribute("position",new ee(this.positions,3)),e.setAttribute("uv",new ee(this.texcoords,2)),e.setAttribute("color",new ee(this.tones,3)),e.setAttribute("shakeWeather",new ee(this.weathering,4)),e.setAttribute("shakeDrain",new ee(this.drainage,4)),e.setAttribute("shakePatina",new ee(this.patina,3)),e.setAttribute("shakeSection",new Di(this.sections,3)),e.setIndex(this.indices),e.computeVertexNormals(),e.computeBoundingSphere(),e}};function rs(s,e,t,n,i,r,o,a,c){let l=Math.hypot(n-t,a-o),u=(n-t)/l,h=(a-o)/l,p=new ot(n-t,c,i-r),f=p.getAttribute("position"),d=p.getAttribute("uv"),m=p.getAttribute("normal");for(let v=0;v<f.count;v++){let g=f.getX(v)/(n-t)+.5,_=f.getY(v)+X.lerp(o,a,g)-c/2,y=f.getZ(v)+(i+r)/2,M=X.lerp(t,n,g);d.setXY(v,(Math.abs(m.getY(v))>.6?y:_)/435,(M*u+_*h)/545),f.setXYZ(v,M,_,y)}p.computeVertexNormals(),s.add(new le(p,e))}function et(s,e,t,n,i,r,o,a,c=3,l=e.joinery){let u=ui(s,l,t,n,i,r,o,a,c),h=u.geometry.getAttribute("position"),p=u.geometry.getAttribute("normal"),f=u.geometry.getAttribute("uv"),d=r>o&&r>a?0:o>a?1:2,m=l===e.sillWood?new Float32Array(h.count):void 0;for(let v=0;v<h.count;v++){let g=Math.abs(d===0?p.getX(v):d===1?p.getY(v):p.getZ(v));if(m&&(m[v]=X.smoothstep(g,.6,.96)),g>.7){let M=d===0?h.getZ(v):h.getX(v),x=d===1?h.getZ(v):h.getY(v);f.setXY(v,M/435+i/585,x/545+(t+n)/975);continue}let _=d===0?Math.abs(p.getY(v))>.6?h.getZ(v):h.getY(v):d===1?Math.abs(p.getZ(v))>.6?h.getX(v):h.getZ(v):Math.abs(p.getX(v))>.6?h.getY(v):h.getX(v),y=d===0?h.getX(v):d===1?h.getY(v):h.getZ(v);f.setXY(v,_/435+i/585,y/545+(t+n)/975)}return m&&u.geometry.setAttribute("cutEnd",new De(m,1)),u}function wc(s,e,t,n){let i=t?-1:1,r=t?0:He,o=u=>r+i*u,a=Qt+4,c=-Oe-214;et(s,e,o(23),n-62,(a+c)/2,39,33,a-c,3,e.eaveWood);let l=[a,-2130,-5310,-7930,c];for(let u=1;u<l.length;u++){let h=l[u-1],p=l[u],f=(h+p)/2;et(s,e,o(221),n-44,f,52,86,h-p-2,2.7,e.eaveWood)}for(let u=0;u<2;u++){let h=63+u*93,p=u===0?[a,-1250,-4360,-7450,c]:[a,-2700,-6030,-8410,c];for(let f=1;f<p.length;f++){let d=p[f-1],m=p[f],v=et(s,e,o(h),n-53-h*.055,(d+m)/2,94,16,d-m-2.4,1.8,e.eaveWood);v.rotation.z=-i*.055}}for(let u of[a,c]){let h=n+36,p=Ft-53,f=p-h,d=[[[0,n-62],[239,n-73],[239,p-239],[f+.7,h-.7],[0,h-.7]],[[0,h+.7],[f-.7,h+.7],[0,p]]];for(let[m,v]of d.entries()){let g=new Yt(v.map(([x,b])=>new Y(o(x),b))),_=new Zt(g,{depth:23.8,bevelEnabled:!0,bevelSize:.65,bevelThickness:.6,bevelSegments:1});_.translate(0,0,u-12);let y=_.getAttribute("position"),M=_.getAttribute("uv");for(let x=0;x<y.count;x++)M.setXY(x,y.getY(x)/435+m*.31,Math.abs(y.getX(x)-r)/545+u/794+m*.81);s.add(new le(_,e.eaveWood))}for(let[m,v]of[[32,h-51],[166,h-63],[32,h+28],[75,h+23]]){let g=new le(new un(2.6,2.95,1.3,10),e.iron);g.rotation.x=Math.PI/2,g.position.set(o(m),v,u+(u===a?12.6:-12.8)),s.add(g)}}}function en(s,e,t,n,i,r,o,a){let c=_e(s,e.loftWood,t,n,i,r,o,a),l=c.geometry,{uv:u,position:h,normal:p}=l.attributes,f=u.clone(),d=e.loftWood.userData,m=d.nextIsland??0;if(d.nextIsland=m+6,d.nextIsland>Tt.grid**2)throw new Error("Interior daylight chart is full");let v=Tt.size/Tt.grid;for(let g=0;g<u.count;g++){let _=m+Math.floor(g/4),y=v-Tt.gutter*2;f.setXY(g,(_%Tt.grid*v+Tt.gutter+u.getX(g)*y)/Tt.size,(Math.floor(_/Tt.grid)*v+Tt.gutter+u.getY(g)*y)/Tt.size);let M=h.getX(g),x=h.getY(g),b=h.getZ(g),w=r>=o&&r>=a?M:o>=a?x:b,S=Math.abs(p.getX(g))>.5?o>=a?b:x:Math.abs(p.getY(g))>.5?r>=a?b:M:r>=o?x:M;u.setXY(g,S/460+.137*m,w/760+.083*m)}return l.setAttribute("loftUV",f),c}function zd(s,e,t,n){let r=new le(new Zt(t,{depth:Oe-405+-1810,bevelEnabled:!1}),e.substrate);r.position.z=-Oe+405,s.add(r);let o=t.clone();for(let[u,h,p,f]of n){let d=new In;d.moveTo(u,h),d.lineTo(u,f),d.lineTo(p,f),d.lineTo(p,h),d.closePath(),o.holes.push(d)}let a=new le(new Zt(o,{depth:26,bevelEnabled:!1}),e.substrate);a.position.z=-101,s.add(a),en(s,e,3500,3700,-1810/2,6060,86,1810);for(let u=0;u<14;u++){let h=1745+u*265,p=it-Math.abs(h-He/2)-163;en(s,e,h,(p+3710)/2,-1789,263,p-3710,38)}en(s,e,3500,5070,-910,3460,156,144),en(s,e,4320,4700,-948,155,1920,156);let c=1480,l=1230;en(s,e,3650,4510,-825,148,Math.hypot(c,l),144).rotation.z=-Math.atan2(c,l),en(s,e,3500,5940,-1380,1310,112,124),en(s,e,3480,6165,-1400,94,550,115)}function gn(s,e,t,n,i,r,o,a=2,c=2,l=0,u=!1,h=e.glass,p=0){!u&&h!==e.upperGlass&&(_e(s,e.room,t,n,i-235,r+40,o+40,16),et(s,e,t-r*.19,n+o*.37,i-206,r*.61,56,44,2,e.insideWood),et(s,e,t+r*(l%2?.24:-.3),n,i-203,38,o,52,2,e.insideWood),l%2===0&&et(s,e,t+r*.15,n-o*.32,i-194,r*.54,48,65,2,e.lining));for(let g of[-r/2,r/2])_e(s,e.insideWood,t+g,n,i-71,49,o+42,213);for(let g of[-o/2,o/2])_e(s,e.insideWood,t,n+g,i-71,r+43,49,213);let f=(r-32)/a,d=(o-32)/c;for(let g=0;g<c;g++)for(let _=0;_<a;_++){let y=new hn(f,d);if(h===e.westGlass||h===e.upperGlass){let x=p+g*a+_,b=h===e.westGlass?[_,g]:[x%wt.cols,Math.floor(x/wt.cols)];y.setAttribute("windowCell",new ee([...b,...b,...b,...b],2))}let M=new le(y,h);M.position.set(t+(_+.5-a/2)*f,n+(g+.5-c/2)*d,i-41),M.rotation.set(.012*Math.sin(l+g*2.3+_),.016*Math.sin(l*2+_+g*.4),0),s.add(M)}let m=(g,_,y,M,x,b,w,S)=>{if(u)return mn(s,e,g,_,y,M,x,b,101*l+w,{exposure:S?.81:.48,nails:S});let T=M>x?S?1.5:1.8:S?1.7:1.6;return et(s,e,g,_,y,M,x,b,T,e.sash)};for(let g of[-r/2,r/2])m(t+g,n,i+24,73,o+110,42,g<0?12:15,!0);for(let g of[-o/2,o/2])m(t,n+g,i+26,r+119,72,42,g<0?29:31,!0);let v=u?mn(s,e,t,n-o/2-22,i+37,r+150,46,114,53+l*91,{exposure:1.22}):et(s,e,t,n-o/2-22,i+37,r+150,46,114,2.6,e.sillWood);if(v.rotation.x=.072,!u){let g=et(s,e,t,n+o/2+47,i+49,r+165,37,133);g.rotation.x=.085,_e(s,e.insideWood,t,n-o/2-52,i+36,r+57,30,68),c===3&&et(s,e,t,n-o/2-41,i+86,r+138,12,14,1.6,e.sillWood)}for(let g=1;g<a;g++)m(t+r*(g/a-.5),n,i-28,24,o-46,26,67+g,!1);for(let g=1;g<c;g++)m(t,n+o*(g/c-.5),i-27,r-42,28,27,79+g,!1)}function Go(s,e,t,n,i,r){let o=[[0,-2],[r*.82,-2],[r,-.7],[r*.97,.7],[r*.72,2.1],[r*.28,2.9],[0,3]],a=new le(new $t(o.map(([c,l])=>new Y(c,l)),10),e);a.rotation.x=Math.PI/2,a.position.set(t,n,i),s.add(a)}function Vd(s,e,t,n,i){let r=new Ve,o=[],a=[],c=[[0,30],[35,30],[42,29],[48,29],[63,26],[70,25],[81,23],[155,20],[255,16],[364,13],[399,13],[426,8],[449,1]],l=n===2160?1:1.55;for(let d=0;d<c.length;d++){let[m,v]=c[d],g=-26*X.smoothstep(m,40,70),_=m*i*l;if(o.push(_,-v,g+5.4,_,0,g+7.6,_,v,g+5.3,_,v,g,_,-v,g),d!==0)for(let y=0;y<5;y++){let M=(d-1)*5+y,x=(d-1)*5+(y+1)%5;a.push(M,M+5,x+5,M,x+5,x)}}let u=o.length/3-5;for(let d=1;d<4;d++)a.push(0,d,d+1,u,u+d+1,u+d);if(i<0)for(let d=0;d<a.length;d+=3)[a[d+1],a[d+2]]=[a[d+2],a[d+1]];r.setAttribute("position",new ee(o,3)),r.setAttribute("uv",new ee(new Float32Array(o.length/3*2),2)),r.setIndex(a),r.computeVertexNormals();let h=new le(r,e.iron);h.position.set(t,n,89),s.add(h),ui(s,e.iron,t-29*i,n,95,44,100,12,1.2);let p=t+i,f=(d,m)=>{let v=new $t(m.map(([_,y])=>new Y(_,y)),24);if(d===e.pivot){let _=v.getAttribute("position"),y=[];for(let M=0;M<_.count;M++)y.push(Math.hypot(_.getX(M),_.getZ(M)),_.getY(M));v.setAttribute("pinSection",new ee(y,2))}let g=new le(v,d);g.position.set(p,n,109),s.add(g)};f(e.pivot,[[0,-49],[7,-49],[7.8,-47],[7.8,44],[13.8,44.7],[14.5,47.4],[13,50],[7,51.5],[0,51.5]]);for(let[d,m,v]of[[-44,-16,-1],[-14,14,1],[16,44,-1]])f(e.iron,[[7.85,d],[11.3,d],[12.3,d+1.4],[12.3,m-1.2],[11.5,m],[7.85,m]]),ui(s,e.iron,p+v*i*9,n+(d+m)/2,100,17,m-d-2,12,1.2);for(let[d,m,v]of[[26,0,9],[104,0,8],[213,0,7],[365,0,6],[-29,-35,7],[-29,35,7]]){let g=d<0?101:89-26*X.smoothstep(d,40,70)+7.6;Go(s,e.bolt,t+d*i*(d>0?l:1),n+m,g+.1,v)}}function Gd(s,e,t){_e(s,e.substrate,7e3/2,3048/2,7,5900,2962,74);let a=is(537),c=170,l=(5720-c)/2,u=l/2;s.add(vo(640,640+l,!0,e.sill),vo(6360-l,6360,!1,e.sill));function h(f,d){let v=Math.max(...[[1490,300,1],[2860,210,.59],[3740,194,.71],[5450,298,.78],[6200,142,.51]].map(([g,_,y])=>y*Math.exp(-(((f-g)/_)**2))));return[9+25*d+182*v*(.46+.85*d),12+Math.pow(d,2)*142+v*(92+138*d)]}for(let f=0;f<4;f++){let g=function(_,y,M,x,b,w){let S=w&&y<250,T=new ot(M,x,b,S?96:1,w?4:32,1),A=T.getAttribute("position"),E=T.getAttribute("uv"),P=T.getAttribute("normal"),R=a()*3,C=a()*3,U=[],D=[],L=[],z=h(_,R%1),N=is(Math.round(_)*73),O=Array.from({length:S?9:0},()=>({at:(N()-.5)*M,r:8+22*N(),depth:2+6*N()}));for(let k=0;k<A.count;k++){if(w){let Q=Math.round(4*(A.getY(k)/x+.5)),ce=A.getZ(k)>0;if(A.setY(k,([0,.12,.5,.87,1][Q]-.5)*x),ce&&A.setZ(k,A.getZ(k)-(Q===4?19:Q===0?10:0)),S&&Q<=1&&ce){let ne=A.getX(k),se=Math.max(...O.map(re=>re.depth*Math.max(0,1-Math.abs(ne-re.at)/re.r)));A.setY(k,A.getY(k)+se*(Q===0?1:.12)),A.setZ(k,A.getZ(k)-se*(Q===0?.76:.14))}}let V=w?A.getY(k):A.getX(k),j=w?A.getX(k):A.getY(k);w&&Math.abs(P.getY(k))>.5&&(V+=P.getY(k)*(b/2-A.getZ(k))),w&&Math.abs(P.getX(k))>.5&&(j+=P.getX(k)*(b/2-A.getZ(k))),!w&&Math.abs(P.getX(k))>.5&&(V+=P.getX(k)*(b/2-A.getZ(k))),E.setXY(k,R+V/435,C+j/545),U.push(w?A.getY(k)*2/x:A.getX(k)*2/M,R%1,w?1:2),D.push(...z),L.push(Po(R%1,_+A.getX(k),y+A.getY(k),w?"rail":"stile"))}T.setAttribute("paintStock",new ee(U,3)),T.setAttribute("paintWear",new ee(D,2)),T.setAttribute("oxideDose",new ee(L,1)),T.computeVertexNormals();let F=new le(T,e.door);F.position.set(_,y,69),s.add(F)};var p=g;let d=640+f*u+(f>=2?c:0),m=10,v=u/m;for(let _=0;_<m;_++){let y=88+a()*8,M=v-2.4,x=2960-y,b=new ot(M,x,31,1,64,1),w=b.getAttribute("position"),S=b.getAttribute("uv"),T=a()*5,A=a()*1.4,E=[],P=d+(_+.5)*v,R=h(P,T%1),C=[],U=[];for(let L=0;L<w.count;L++)S.setXY(L,T+w.getX(L)/435,A+w.getY(L)/545),E.push(w.getX(L)*2/M,T%1,0),C.push(...R),U.push(Po(T%1,P,(2960+y)/2+w.getY(L),"board"));b.setAttribute("paintStock",new ee(E,3)),b.setAttribute("paintWear",new ee(C,2)),b.setAttribute("oxideDose",new ee(U,1));let D=new le(b,e.door);D.position.set(P,(2960+y)/2,43+a()*5),s.add(D)}for(let _ of[d+34,d+u-34])g(_,1527,65,2866,36,!1);for(let[_,y]of Io)g(d+u/2,_,u-129,y,68,!0)}_e(s,e.insideWood,3500,1523,53,c+31,2935,147),_e(s,e.trim,3500,1523,85,c-12,2937,112),_e(s,e.fascia,3500,2948,95,c+54,75,166);for(let f of[578,6422])et(s,e,f,1515,34,115,2935,126,4,e.sillWood);et(s,e,3500,3010,38,6e3,114,137,4);for(let[f,d]of[[421,3470],[3530,6579]]){let m=(f+d)/2;et(s,e,m,3048,160,d-f-44,40,337);let v=et(s,e,m,3106,153,d-f,49,412);v.rotation.x=.14,et(s,e,m,3056,348,d-f,39,37),et(s,e,m,3040,332,d-f-23,22,32),t.plane([f-9,3102,370],[1,0,0],[0,.139,-.99],d-f+18,395,{course:120,tone:.57});for(let g of[f+98,m,d-98]){let _=new Yt;_.moveTo(0,0),_.lineTo(0,170),_.lineTo(237,170),_.lineTo(237,142),_.quadraticCurveTo(208,140,190,118),_.bezierCurveTo(114,115,105,87,88,58),_.quadraticCurveTo(62,24,32,22),_.lineTo(24,0),_.closePath();let y=new le(new Zt(_,{depth:58,curveSegments:5,bevelEnabled:!0,bevelSegments:1,bevelSize:2,bevelThickness:1.7}),e.lining);y.rotation.y=-Math.PI/2,y.position.set(g+29,2895,65),s.add(y)}}for(let{at:f,sign:d,lower:m}of Uo)for(let v of es)(m||v!==es[0])&&Vd(s,e,f,v,d);for(let f of[640+u-54,3500+c/2+u-54]){_e(s,e.iron,f,1217,94,39,132,12);let d=new le(new Vi(34,6,7,24),e.iron);d.position.set(f,1204,108),s.add(d);for(let m of[-47,47])Go(s,e.bolt,f,1217+m,105,6);_e(s,e.iron,f+54,1390,108,238,24,10);for(let m of[-7,65,129])_e(s,e.bolt,f+m,1390,113,22,51,14)}}function Hd(s,e,t){let l=-44*Math.PI/180,u=Math.cos(l),h=Math.sin(l),f=[[-1135,760],[1135,760],[1350,545],[1350,-545],[1135,-760],[-1135,-760],[-1350,-545],[-1350,545]].map(([T,A])=>[T*u+A*h,-T*h+A*u]);for(let T=0;T<f.length;T++){let[A,E]=f[T],[P,R]=f[(T+1)%f.length],C=P-A,U=R-E,D=Math.hypot(C,U),L=[C/D,0,U/D],z=T===0||T===4?[{y:5690,h:725,w:535},{y:1570,h:700,w:525}]:[],N=z.map(({y:V,w:j,h:Q})=>[(D-j)/2,V-Q/2-65,(D+j)/2,V+Q/2-65]),O=z.flatMap(({y:V,w:j,h:Q})=>fi(D/2,V-Q/2-65-24,j+84,V>4e3?1480:810,j/2+18));if(T===0&&O.push([D*.13,6805,148,1090,.45]),T===2)for(let V of[.19,.76]){let j=-2100+A+C*V,Q=2e3+1390*(j+1605)/1640-65;O.push([D*V,Q+300,118,390,.57])}t.plane([-2100+A,65,-6500+E],L,[0,1,0],D,6805,{course:124,tone:.93,pieceVariation:.22,openings:N,runoff:O,backgroundPatina:.36});let F=new $e;F.position.set(-2100+(A+P)/2,0,-6500+(E+R)/2),F.rotation.y=Math.atan2(-L[2],L[0]),s.add(F);let k=30;for(let V of[...z].reverse()){let j=V.y-V.h/2,Q=V.y+V.h/2;_e(F,e.substrate,0,(j+k)/2,-38,D+34,j-k,69);let ce=(D-V.w)/2;for(let ne of[-1,1])_e(F,e.substrate,ne*(V.w+ce)/2,V.y,-38,ce+15,V.h,69);k=Q}_e(F,e.substrate,0,(6870+k)/2,-38,D+34,6870-k,69);for(let{y:V,h:j,w:Q}of z){gn(F,e,0,V,0,Q,j,2,2,T);for(let ce of[-1,1])Go(F,e.iron,ce*(Q/2+18),V-j/2-24,94,4.8)}for(let[V,j,Q]of[[2520,66,44],[2590,43,30],[6480,62,59],[6740,133,105]])_e(F,e.trim,0,V,18,D+22,Q,j);if(D>1e3)for(let V of[-D*.36,D*.36])Ro(F,e.fascia,[V,6470,24],[V,6900,257],66,60),_e(F,e.insideWood,V,6890,142,78,80,274)}let d=new $e;d.position.set(-2100,0,-6500),s.add(d);let m=(T,A,E,P,R)=>{let C=new le(new un(E,P,A,8,1,!1,Math.PI/8),R);C.position.y=T,d.add(C)};d.rotation.y=l;let v=(T,A,E,P,R,C)=>{m(T,A,E-16,P-16,e.lining);let U=Math.cos(Math.PI/8),D=(E+P)/2;for(let L=0;L<8;L++){let z=L*Math.PI/4,N=new $e,O=D*U;N.position.set(O*Math.sin(z),0,O*Math.cos(z)),N.rotation.y=z,d.add(N),mn(N,e,0,T,-14,2*D*Math.sin(Math.PI/8)-4.5,A,28,R+L*19,{mitre:!0,rake:(E-P)*U/A,exposure:C})}};v(6830,225,1560,1360,883,.99),v(6954,60,1585,1570,709,1.14),m(7150,364,1490,1535,e.substrate),v(7332,60,1530,1510,285,1.2),m(7379,36,1500,1490,e.lining),v(8505,100,1505,1505,491,.73),v(8606,117,1680,1504,360,.68),v(8678,58,1720,1680,741,1.17);let g=1460,_=g*Math.cos(Math.PI/8);for(let T=-5;T<=5;T++){let A=T*225,E=Math.min(_-35,_*Math.SQRT2-Math.abs(A)-116);en(d,e,0,8447,A,2*E,26,222)}for(let T of[-490,490])en(d,e,0,8385,T,2*_-88,96,106);let y=8710,M=9935,x=1720*Math.cos(Math.PI/8),b=M-y,w=Math.hypot(b,x);for(let T=0;T<8;T++){let A=T*Math.PI/4,E=new $e;E.position.set(_*Math.sin(A),0,_*Math.cos(A)),E.rotation.y=A,d.add(E);let P=2*g*Math.sin(Math.PI/8);gn(E,e,0,7932,0,P-75,1005,2,2,T,!0,e.upperGlass,4*T),mn(E,e,-P/2+12,7930,12,91,1110,123,982+T*13,{exposure:1.08}),mn(E,e,0,7405,9,P,55,58,916+T*13,{exposure:.86,nails:!1});let R=A+l,C=Math.sin(R),U=Math.cos(R),D=[U,0,-C],L=2*1540*Math.sin(Math.PI/8),z=1540*Math.cos(Math.PI/8);t.plane([-2100+C*z-D[0]*L/2,6980,-6500+U*z-D[2]*L/2],D,[0,1,0],L,331,{course:89,tone:1.03,runoff:[[L*.088,341,104,295,.68],[L*.87,337,75,192,.47]]});let N=2*1720*Math.sin(Math.PI/8),O=[-x*C/w,b/w,-x*U/w];t.plane([-2100+C*x-D[0]*N/2,y+3,-6500+U*x-D[2]*N/2],D,O,N,w,{gable:[y+3,y+3+w],course:111,tone:.65,runoff:[[N*(.48+.025*Math.sin(T*4)),w-98,59+12*(T%3),520+T%3*185,.79]]})}m((y+M)/2,M-y,22,1720,e.roofEdge);for(let T=0;T<8;T++){let A=(T+.5)*Math.PI/4;Ro(d,e.fascia,[1720*Math.sin(A),y+3,1720*Math.cos(A)],[0,M+12,0],26,24)}m(9897,86,48,139,e.iron),m(9853,11,140,150,e.iron),m(9949,51,53,86,e.iron),m(10011,89,19,34,e.iron),m(10150,200,1,16,e.bolt);let S=new le(new ri(43,12,8),e.iron);S.position.y=10040,d.add(S)}function zo(s,e,t,n,i,r,o,a,c,l){let u=Math.hypot(i-n,c-a),h=(i-n)/u,p=(c-a)/u,f=h>0?1:-1;rs(s,e.lining,Math.min(n,i),Math.max(n,i),r,o,h>0?a:c,h>0?c:a,80),t.plane([n,a,f>0?o:r],[0,0,f],[h,p,0],r-o,u,{course:171,tone:l});for(let d of[r,o])rs(s,e.fascia,Math.min(n,i),Math.max(n,i),d+24,d-24,h>0?a:c,h>0?c:a,89)}function Wd(s,e,t){let n=(p,f,d,m,v,g,_=.5)=>{let y=f-p,M=(p+f)/2;_e(s,e.substrate,M,(v+65)/2,(d+m)/2,y-230,v-65,d-m-290);let x=new Yt;x.moveTo(p,v-32),x.lineTo(f,v-32),x.lineTo(M,g-12),x.closePath();let b=new le(new Zt(x,{depth:d-m-20,bevelEnabled:!1}),e.substrate);b.position.z=m+10,s.add(b);let w=y*_,S=[[w-370,910,w+370,1670]];t.plane([p,65,d],[1,0,0],[0,1,0],y,g-65,{gable:[v,g],openings:S,tone:.93}),gn(s,e,p+w,1355,d,740,745,2,2),t.plane([p,65,m],[0,0,1],[0,1,0],d-m,v-65,{tone:.93}),t.plane([f,65,d],[0,0,-1],[0,1,0],d-m,v-65,{tone:.94}),t.plane([f,65,m],[-1,0,0],[0,1,0],y,g-65,{gable:[v,g]});let T=150,A=v-T*(g-v)/(y/2);zo(s,e,t,p-T,M,d+185,m-135,A,g,.48),zo(s,e,t,f+T,M,d+185,m-135,A,g,.48);for(let E of[p,f])_e(s,e.trim,E,v/2,d,53,v,68)};n(-4520,-1420,-8500,-12600,2030,3470),n(6330,9140,-2050,-7360,3010,5110,.78);let i=-1460,r=-3430,o=-9550,a=2120,c=3370;_e(s,e.substrate,i/2,1040,(r+o)/2,-i-160,2035,r-o-200);let l=-4560,u=l-o;t.plane([i,65,o],[0,0,1],[0,1,0],r-o,a-65,{tone:.84,openings:[[u-313,820,u+313,1732]],runoff:fi(u,790,718,710)}),t.plane([i,65,r],[1,0,0],[0,1,0],-i,c-65,{shed:[a,c],tone:.96,openings:[[385,824,1005,1730]],runoff:fi(695,790,706,715)}),gn(s,e,i+695,1340,r,620,921,2,2,1);let h=new $e;h.rotation.y=-Math.PI/2,h.position.set(i-34,0,l),s.add(h),gn(h,e,0,1340,0,625,914,2,2,1),zo(s,e,t,i-145,35,r+150,o-125,a-120,c+20,.49)}function Tc(s){let e=new $e,t=new Vo;_e(e,s.stone,3500,33,-Oe/2,He-70,70,Oe-60),_e(e,s.lining,3500,64,-Oe/2,He-15,40,Oe-12),_e(e,s.substrate,3500,(Ft+75)/2,-Oe/2,He-380,Ft-75,Oe-380);let n=new Yt;n.moveTo(0,Ft),n.lineTo(He,Ft),n.lineTo(He/2,it),n.closePath();let i=[[530,0,6470,2930],[2800,3810,4200,4940],[3308,5618,3692,6272]];zd(e,s,n,i.slice(1));let r=122,o=[...fi(3500,3761,1615,690),...fi(3500,5598,460,730)];t.plane([0,65,0],[1,0,0],[0,1,0],He,it-65,{course:r,gable:[Ft,it],openings:i,runoff:o,close:(y,M)=>y<1550&&M<3400}),t.plane([He,65,-Oe],[-1,0,0],[0,1,0],He,it-65,{course:r,gable:[Ft,it]});let a=[],c=[],l=0;for(let y of[-1680,-4190,-6650]){let M=Oe+y;a.push([M-485,1230,M+485,2445]),c.push(...fi(M,1201,1065,l===0?1060:730));let x=new $e;x.position.set(0,0,y),x.rotation.y=-Math.PI/2,e.add(x),gn(x,s,0,1880,0,980,1170,vt.cols,vt.rows,l,!1,l===0?s.westGlass:s.glass),l++}t.plane([0,65,-Oe],[0,0,1],[0,1,0],Oe,Ft-65,{course:r,openings:a,runoff:c,close:y=>y>Oe-2800}),t.plane([He,65,0],[0,0,-1],[0,1,0],Oe,Ft-65,{course:r});for(let y of[38,He-38])et(e,s,y,1780,14,69,3420,55,3,s.eaveWood);for(let y of[12,He-12])et(e,s,y,1780,-32,52,3420,76,3,s.eaveWood);Gd(e,s,t);let u=new $e;e.add(u);for(let[y,M]of[3137,3863].entries())gn(e,s,M,4440,1,640,1095,2,3,y,!1,s.upperGlass,32+6*y);_e(e,s.trim,3500,4440,25,79,1255,79),_e(e,s.trim,3500,5053,54,1590,55,118),_e(e,s.fascia,3500,3853,53,1615,55,131),gn(e,s,3500,6010,2,376,642,1,2,1,!1,s.upperGlass,44);let h=(it-Ft)/(He*.5),p=-221,f=He+221,d=Ft-221*h,m=Math.hypot(He/2-p,it-d),v=(He/2-p)/m,g=(it-d)/m;rs(e,s.lining,p,He/2,Qt,-Oe-210,d,it,87),rs(e,s.lining,He/2,f,Qt,-Oe-210,it,d,87);let _=[];for(let[y,M]of[[3450,-3830],[2640,-6760]]){let x=(y-238-p)/v;_.push([M+Oe+210-260,x,180,2130,.66],[M+Oe+210+250,x,96,1160,.46])}t.plane([p,d,-Oe-210],[0,0,1],[v,g,0],Oe+210+Qt,m,{course:171,tone:.66,runoff:_}),t.plane([f,d,Qt],[0,0,-1],[-v,g,0],Oe+210+Qt,m,{course:171,tone:.66});for(let y of[Qt,-Oe-210])Oo(e,s,p-17,He/2,d+8,it+12,y,y===Qt),Oo(e,s,He/2,f+17,it+12,d+8,y,y===Qt);return wc(e,s,!0,d),wc(e,s,!1,d),_e(e,s.roofEdge,He/2,it+18,-Oe/2,83,49,Oe+465),Hd(e,s,t),Wd(e,s,t),ko(e,s,3450,-3830,it-325,19),ko(e,s,2640,-6760,it-1100,23),()=>{u.add(Sc(s));let y=vc(e,{keepIndices:!0}),M=new le(t.geometry(),s.shake);return M.name="coast.cedar-shakes",M.castShadow=!0,M.receiveShadow=!0,y.add(M),y.traverse(x=>{x instanceof le&&yc(x.geometry)}),y.name="coast.station",y}}function Ac(s,e){let t=new Map(Object.entries(e).map(([c,l])=>[l,c])),n=new Set;function i({array:c,itemSize:l,normalized:u}){return n.add(c.buffer),{array:c,itemSize:l,normalized:u}}let r=s.children.map(c=>{let l=c,u=t.get(l.material);if(!u||!l.isMesh)throw new Error("Unexpected coastal building part");let h=l.geometry,p=h.boundingSphere;return{stock:u,name:l.name,shadow:l.castShadow,receive:l.receiveShadow,channels:Object.fromEntries(Object.entries(h.attributes).map(([f,d])=>[f,i(d)])),index:h.index?i(h.index):void 0,sphere:p?[p.center.x,p.center.y,p.center.z,p.radius]:void 0}}),o=e.ramp.userData.nailSeats.map(c=>c.toArray());return{station:{pieces:r,seats:o,nextIsland:e.loftWood.userData.nextIsland},transfer:[...n]}}async function Xd(s){let t=("packed"in s?Co(new Response(s.packed)):"url"in s?mc(s.url):Promise.resolve(s.survey)).catch(()=>{}),n=Eo(f=>{s.stationGround?.postMessage(f),s.stationGround?.close(),self.postMessage({ground:f})}),i=fc();hc({yard:n,ripples:i});let r=new Map,o=bo(),a=await t;for(let[f,d]of o.entries())r.set(f,dc(d,a?.get(f)));let{bytes:c,soil:l}=n,u=[c.buffer,l.buffer,i.buffer];for(let f of r.values())for(let d of Object.values(f))u.push(d.buffer);let h="survey"in s?void 0:a,p=h?.values().next().value?.channels[0];p&&u.push(p.buffer),self.postMessage({bytes:c,soil:l,ripples:i,tiles:r,survey:h},{transfer:u})}self.onmessage=s=>{if(self.onmessage=null,"station"in s.data){let e=s.data.station,t=_c(),n=Tc(t);e.onmessageerror=()=>{e.close(),self.postMessage({failed:!0})},e.onmessage=({data:i})=>{e.close();let r=Ac(uc(i,n),t);self.postMessage({station:r.station},{transfer:r.transfer})}}else Xd(s.data).catch(()=>self.postMessage({failed:!0}))};})();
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
