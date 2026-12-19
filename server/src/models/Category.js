import mongoose from 'mongoose';
const schema = new mongoose.Schema({name:{type:String,required:true,trim:true,unique:true,maxlength:50},slug:{type:String,required:true,unique:true},icon:{type:String,default:'🍽️'}},{timestamps:true});
export default mongoose.model('Category',schema);
