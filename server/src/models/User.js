import mongoose from 'mongoose';
const schema = new mongoose.Schema({
 name:{type:String,required:true,trim:true,minlength:2,maxlength:80},
 email:{type:String,required:true,unique:true,lowercase:true,trim:true},
 phone:{type:String,default:'',trim:true,maxlength:30},
 password:{type:String,required:true,select:false},
 role:{type:String,enum:['user','admin'],default:'user'},
 telegramId:{type:String,unique:true,sparse:true,select:false},
 telegramLinkCodeHash:{type:String,select:false},
 telegramLinkExpiresAt:{type:Date,select:false}
},{timestamps:true});
export default mongoose.model('User',schema);
