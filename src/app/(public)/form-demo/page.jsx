"use client"
import { zodResolver } from '@hookform/resolvers/zod'
import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import z, { email } from 'zod'



export default function FormDEmoPage() {

    const demoFromate = z.object({
        name: z
            .string()
            .trim()
            .min(5, 'add min 5 latter'),
        email: z
            .string()
            .trim()
            .email(),
        number: z
            .string()
            .trim()
            .min(5, 'add min 5 number')
            .max(11, 'you can add max 11 numbers')
    })


    const { register, handleSubmit, formState: { errors }, reset } = useForm({
        resolver: zodResolver(demoFromate),
        defaultValues: {
            name: '',
            email: '',
            number: ''
        }
    })

    const onSubmint = async(data)=>{
        console.log(data)
        reset()
    }

    return (
        <div className='demo-form-wrapper '>
            <form action="" className='demo-form ' onSubmit={handleSubmit(onSubmint)} >

                <label htmlFor="" className='demo-label'>Full Name</label>
                <input
                    type="text"
                    placeholder='Input your name'
                    className='demo-input'

                    {...register('name')}
                />

                <label htmlFor="" className='demo-label'>Email</label>
                <input
                    type="email"
                    placeholder='Input your email '
                    className='demo-input'

                    {...register('email')}

                />

                <label htmlFor="" className='demo-label'>Number</label>
                <input
                    type="text"
                    placeholder='Input your number'
                    className='demo-input'
                    {...register('number')}
                />


                {
                    errors.number && <p className='demo-error'>{errors.number.message}</p>
                }



                <button type='submit' className='demo-button'>Submit</button>

            </form>
        </div>
    )
}






















































// 'use client'
// import { zodResolver } from '@hookform/resolvers/zod'
// import React from 'react'
// import { useForm } from 'react-hook-form'
// import z from 'zod'


// export default function FromDemoPage() {

//     const demeFormate = z.object({
//         name: z
//             .string()
//             .trim()
//             .min(5, 'add min 5 letter'),
//         email: z
//             .string()
//             .trim()
//             .email('add a valid email'),

//         number: z
//             .string()
//             .trim()
//             .min(7, 'add min 7 number')
//             .max(11, 'add max 11 number')
//     })

//     const { register, handleSubmit, formState: { errors }, reset } = useForm({
//         resolver: zodResolver(demeFormate),
//         defaultValues: {
//             name: "",
//             email: '',
//             number: ""
//         }
//     })
//     const onSubmint = async (data) => {
//         console.log(data)
//         reset()
//     }
//     return (
//         <div className='demo-form-wrapper'>
//             <form onSubmit={handleSubmit(onSubmint)} className='demo-form' noValidate>
//                 <label htmlFor="" className='demo-label'>Full Name:</label>
//                 <input
//                     type="text"
//                     placeholder='input your name'
//                     {...register('name')}
//                     className='demo-input'
//                 />
//                 {errors.name && (
//                     <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>
//                 )}


//                 <label htmlFor="">Email</label>
//                 <input
//                     type="text"
//                     placeholder='input your name'
//                     {...register('email')}
//                 />
//                 {errors.email && (
//                     <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>
//                 )}


//                 <label htmlFor="">Full Name:</label>
//                 <input
//                     type="text"
//                     placeholder='input your name'
//                     {...register('number')}
//                 />
//                 {errors.number && (
//                     <p className="mt-1 text-xs text-red-500">{errors.number.message}</p>
//                 )}


//                 <button type='submit'>submint</button>

//             </form>
//         </div>
//     )
// }
