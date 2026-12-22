class Session {
  constructor(){this.data=null;this.key=null;this.identity=null;this.epoch=0;}
  open(key,identity,data){this.clear();this.key=key;this.identity=identity;this.data=data;}
  clear(){this.key?.fill(0);this.data=null;this.key=null;this.identity=null;this.epoch++;}
  matches(identity){return !!this.key&&this.identity===identity;}
}
module.exports={Session};
