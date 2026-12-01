import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import { z } from 'zod';

const schema = z.object({
  kind: z.enum(['Initial inquiry','Follow-up','Free trial invitation','Pricing inquiry','Enrollment confirmation','Polite reminder']),
  name: z.string().max(100).default(''), course: z.string().max(100).default(''),
  academy: z.string().min(1).max(120), language: z.string().max(40), tone: z.string().max(80),
  trial: z.number().int().min(5).max(180), pricing: z.string().max(500), inquiry: z.string().max(3000).default(''),
});
function template(d:z.infer<typeof schema>){
 const hi=d.name?`Assalamu alaikum ${d.name},`:'Assalamu alaikum,';
 const text:Record<string,string>={
  'Initial inquiry':`Thank you for reaching out to ${d.academy}. We would be happy to help you explore our ${d.course||'courses'} program. Our classes are personalized to each learner's goals and schedule. ${d.pricing} Please let us know what days and times work best for you.`,
  'Follow-up':`I wanted to follow up on your interest in our ${d.course} classes. I'm happy to answer any questions or help you find a suitable schedule. Would you like to arrange a short introductory conversation?`,
  'Free trial invitation':`We'd be delighted to invite you to a free ${d.trial}-minute trial class for ${d.course}. It is a relaxed way to meet the teacher and see if the class is a good fit. What days and times work best for you?`,
  'Pricing inquiry':`Thank you for asking about ${d.course}. ${d.pricing} If you share your preferred schedule and learning goals, we can suggest a suitable option.`,
  'Enrollment confirmation':`We're pleased to welcome you to ${d.academy} for ${d.course}! We will be in touch to confirm your class schedule and share the details you need to get started. Please reply if you have any questions.`,
  'Polite reminder':`Just a friendly reminder about your ${d.course} inquiry with ${d.academy}. If you're still interested, reply whenever it is convenient and we'll be glad to help. If your plans have changed, that's completely fine too.`,
 };
 return `${hi}\n\n${text[d.kind]}\n\nWarm regards,\n${d.academy}`;
}
export async function POST(request:Request){
 const parsed=schema.safeParse(await request.json().catch(()=>null));
 if(!parsed.success)return NextResponse.json({error:'Please check the reply details and try again.'},{status:400});
 const d=parsed.data;const key=process.env.OPENAI_API_KEY;
 if(!key)return NextResponse.json({mode:'template',reply:template(d)});
 try{
  const client=new OpenAI({apiKey:key});
  const result=await client.chat.completions.create({model:process.env.OPENAI_MODEL||'gpt-4o-mini',temperature:0.6,max_tokens:450,messages:[
   {role:'system',content:`Write a concise, warm reply for ${d.academy}. Use ${d.language}; tone: ${d.tone}. Context: response type ${d.kind}; course ${d.course}; trial duration ${d.trial} minutes; pricing information: ${d.pricing}. Do not invent details, promise results, or claim a message was sent. Address the parent/adult learner respectfully. Output only the draft.`},
   {role:'user',content:`Name: ${d.name||'not provided'}\nOriginal inquiry/context: ${d.inquiry||'not provided'}`},
  ]});
  const reply=result.choices[0]?.message?.content?.trim();if(!reply)throw new Error('Empty AI response');
  return NextResponse.json({mode:'ai',reply});
 }catch{return NextResponse.json({mode:'template',reply:template(d),notice:'AI is unavailable; showing a template draft.'});}
}
