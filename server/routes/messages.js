import {Router} from 'express';
import Message from '../models/Message.js';
import Listing from '../models/Listing.js';
import {protect} from '../middleware/auth.js';
const router=Router();router.use(protect);
router.get('/',async(req,res)=>{
 const messages=await Message.find({$or:[{sender:req.user._id},{recipient:req.user._id}]}).populate('sender recipient','name').populate('listing','title images seller').sort({createdAt:-1}).limit(500);
 const map=new Map();
 for(const m of messages){
  if(!m.listing)continue;
  const buyerId=String(m.sender._id)===String(m.listing.seller)?String(m.recipient._id):String(m.sender._id);
  const key=String(m.listing._id)+':'+buyerId;
  if(!map.has(key))map.set(key,{listing:m.listing,buyerId,lastMessage:m,unread:0});
  if(String(m.recipient._id)===String(req.user._id)&&!m.read)map.get(key).unread++;
 }
 res.json({conversations:[...map.values()]});
});
router.get('/:listingId',async(req,res)=>{
 const item=await Listing.findById(req.params.listingId);if(!item)return res.status(404).json({message:'Listing not found.'});
 const buyerId=String(item.seller)===String(req.user._id)?req.query.buyerId:String(req.user._id);
 if(!buyerId||String(item.seller)===buyerId)return res.status(400).json({message:'Invalid conversation.'});
 if(String(item.seller)!==String(req.user._id)&&buyerId!==String(req.user._id))return res.status(403).json({message:'Not allowed.'});
 const allowed=await Message.exists({listing:item._id,$or:[{sender:buyerId,recipient:item.seller},{sender:item.seller,recipient:buyerId}]});
 if(!allowed)return res.json({messages:[],buyerId});
 const messages=await Message.find({listing:item._id,$or:[{sender:buyerId,recipient:item.seller},{sender:item.seller,recipient:buyerId}]}).populate('sender','name').sort({createdAt:1}).limit(300);
 await Message.updateMany({listing:item._id,sender:buyerId,recipient:req.user._id,read:false},{$set:{read:true}});
 res.json({messages,buyerId});
});
router.post('/:listingId',async(req,res)=>{
 const body=String(req.body.body||'').trim();if(!body||body.length>1200)return res.status(400).json({message:'Message must contain 1–1200 characters.'});
 const item=await Listing.findById(req.params.listingId);if(!item)return res.status(404).json({message:'Listing not found.'});
 const buyerId=String(item.seller)===String(req.user._id)?String(req.body.buyerId||''):String(req.user._id);
 if(!buyerId||buyerId===String(item.seller))return res.status(400).json({message:'Invalid conversation.'});
 const allowed=await Message.exists({listing:item._id,$or:[{sender:buyerId,recipient:item.seller},{sender:item.seller,recipient:buyerId}]});
 if(!allowed&&buyerId===String(req.user._id)&&String(item.seller)!==String(req.user._id)){}else if(!allowed)return res.status(403).json({message:'Conversation not found.'});
 const recipient=String(req.user._id)===String(item.seller)?buyerId:item.seller;
 const message=await Message.create({listing:item._id,sender:req.user._id,recipient,body});
 const populated=await message.populate('sender','name');
 const buyer=String(req.user._id)===String(item.seller)?buyerId:String(req.user._id);
 req.app.get('io')?.to(`conversation:${item._id}:${buyer}`).emit('new-message',populated);
 res.status(201).json({message:populated});
});
export default router;