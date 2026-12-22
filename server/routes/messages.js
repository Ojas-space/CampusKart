import {Router} from 'express';
import Message from '../models/Message.js';
import Listing from '../models/Listing.js';
import {protect} from '../middleware/auth.js';
const router=Router();router.use(protect);
router.get('/:listingId',async(req,res)=>{
 const item=await Listing.findById(req.params.listingId);if(!item)return res.status(404).json({message:'Listing not found.'});
 if(String(item.seller)!==String(req.user._id)&&!await Message.exists({listing:item._id,$or:[{sender:req.user._id},{recipient:req.user._id}]}))return res.json({messages:[]});
 const messages=await Message.find({listing:item._id,$or:[{sender:req.user._id},{recipient:req.user._id}]}).populate('sender','name').sort({createdAt:1}).limit(300);res.json({messages});
});
router.post('/:listingId',async(req,res)=>{
 const body=req.body.body?.trim();if(!body)return res.status(400).json({message:'Message cannot be empty.'});
 const item=await Listing.findById(req.params.listingId);if(!item)return res.status(404).json({message:'Listing not found.'});
 let recipient=item.seller;if(String(item.seller)===String(req.user._id)){const prior=await Message.findOne({listing:item._id,sender:{$ne:req.user._id}}).sort({createdAt:-1});if(!prior)return res.status(400).json({message:'No buyer conversation exists yet.'});recipient=prior.sender;}
 const message=await Message.create({listing:item._id,sender:req.user._id,recipient,body});res.status(201).json({message:await message.populate('sender','name')});
});
router.get('/',async(req,res)=>{const messages=await Message.find({$or:[{sender:req.user._id},{recipient:req.user._id}]}).populate('sender recipient','name').populate('listing','title images').sort({createdAt:-1}).limit(100);res.json({messages});});
export default router;