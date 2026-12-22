import mongoose from 'mongoose';
const schema = new mongoose.Schema({ listing:{type:mongoose.Schema.Types.ObjectId,ref:'Listing',required:true}, sender:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true}, recipient:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true}, body:{type:String,required:true,trim:true,maxlength:1200}, read:{type:Boolean,default:false} },{timestamps:true});
schema.index({listing:1,createdAt:1});
export default mongoose.model('Message',schema);