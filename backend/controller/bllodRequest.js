import { request } from "express"
import { RequestModel } from "../models/requestSchema.js"
import userModel from "../models/userModel.js"
import { NotificationModel } from "../models/notification.js"
import mongoose from "mongoose"



export const sendRequest=async(req,res)=>{
    try{
        const{bloodT,urgency,home,area,city,pincode,unit}=req.body

         const request=await RequestModel.create({
            "userId":req.userId.id,
            "bloodType":bloodT,
            "unitsRequested":unit,
            address: {
                house:home,
                area,
                city,
                pincode
              },
              "urgency":urgency,
})    

   
   const user = await userModel.find({
    bloodType: bloodT,
    _id: { $ne: req.userId.id }
});

        

            for(const e of user){
                const notification=await NotificationModel.create({
                    "user":e._id,
                    "request":request._id,
                   
                })
               request.notification=notification._id
               
            }
            await request.save()
            return res.json({success:true,msg:"successfully submitted"})
        
    }
    catch(e){
        res.json({success:true,error:e.message})
        console.log(e.message)
    }
}

export const getNotification=(async(req,res)=>{
try{
    console.log(req.userId.id)

    const allRequest=await NotificationModel.find({user: req.userId.id}).populate('request');
    res.json({success:true,allRequest})
 
    
   

 


}
catch(e){
    res.json({success:false,error:e.message})
}
})


//accept the reqauest 

export const accept= (async(req,res)=>{
    try{
        const{id}=req.body
        const request=await RequestModel.findOneAndUpdate({_id:id},
            {
                status:"Accepted",
                matchedDonors:req.userId.id
            },
            {new:true}
        ) 
        console.log(request)
       
        res.json({success:true,request})



    }
    catch(e){
        res.json({success:false,error:e.message})
    }
})



export const userbloodRequest=(async(req,res)=>{
    try{
    const request=await RequestModel.find({"userId":req.userId.id}).populate("matchedDonors")
    // const request=Arequest.map(e=>e.matchedDonors).flat()
    // console.log(request)
    res.json({success:true, request})
    }
    catch(e){
        req.json({success:false,error:e.message})
    }
})

//delete blood request

export const deleteRequest=(async(req,res)=>{
    try{
        const {id}=req.body
        if(!id){
            console.log("id not found ")
        }
        console.log('bhai')
        console.log(id)
        const notification=await NotificationModel.findOne({"request":id})
        console.log(notification._id)
        
        console.log(notification)
        await RequestModel.findOneAndDelete({_id:id});
       
        
        await NotificationModel.findOneAndDelete({_id:notification._id})
        return res.json({success:true,msg:" Donated successfully"})

    }catch(e){
        console.log(e.message)
        return res.json({success:false,error:e.message})

    }
})

