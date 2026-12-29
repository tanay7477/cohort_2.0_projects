import { StateSchema, MessagesValue,ReducedValue, StateGraph, START, END , type GraphNode} from "@langchain/langgraph";
//state graph ke through hum graph bnate
//stateschema : data that is shared between two nodes , wo jis format main shared hoga , uska format defined by stateschema  

// import type {GraphNode} from "@langchain/langgraph";
import {HumanMessage} from "@langchain/core/messages"
import {z} from 'zod'
// zod for defining type

import {groqModel , cohereModel ,openROuterModel} from "./models.service.js"
import {createAgent , providerStrategy , toolStrategy} from "langchain"
//graph node ko as a type ,import kiya 

//what is STATE?
//ek node se dusre node pe data bhejna hai to STATE ka use karenge
//state kind of ek obj ki trah hota hai jisme hum data store kar sakte hai aur usse ek node se dusre node pe bhej sakte hai

// langchain main types btane ke liye we use zod

//!jahan hum ek proper workflow ke sath chezein krna chahte means maintaing a flow or following a procedure then there we use langraph
// if we try to create a workflow by vanilla js then usse productivity kam ho jaeji code jada likhna pdega

// State object {
//              message 0r problem:"",
//              solution_1: "",
//              solution_2:"",
//              judge:{
//                      solution_1_score:, 
//                        solution_2_score:,
//                        solution_1_reasoning,
//                        solution_2_reasoning
//                     }
//                 }

const State = new StateSchema({
  // message kho yaah user problem
  messages: MessagesValue,
  solution_1: new ReducedValue(z.string().default(""),{
              reducer :(current,next) => {
                  return next
              }
  }),
  solution_2: new ReducedValue(z.string().default(""),{
              reducer :(current, next) => {
                return next
              }
  }),
  judge_recommendation: new ReducedValue(
    z.object({
     solution_1_score: z.number(),
    solution_2_score: z.number(),
    solution_1_reasoning: z.string(),
    solution_2_reasoning: z.string(),
    winner: z.enum(["solution_1", "solution_2"]),
    }).default({
              solution_1_score: 0,
              solution_2_score: 0,
              solution_1_reasoning : "",
              solution_2_reasoning : "",
              winner: "solution_1" as "solution_1" | "solution_2"
  }),
              {
                reducer: (current, next)=>{
                  return next
                }
              }
)
})

// <> means yeh input mangega type of state 
const solutionNode:GraphNode<typeof State> = async (state:typeof State) => 
  {   
    //start node pe jo userinput deta wo start node se solution node pe ata hai input wo print

    const [groq_solution , cohere_solution] =  await Promise.all([
      groqModel.invoke(state.messages[0].text),
      cohereModel.invoke(state.messages[0].text),

    ])

    return{
      solution_1: groq_solution.text,
      solution_2: cohere_solution.text
      }
}

const judgeSchema = z.object({
  solution_1_score: z.number().min(0).max(10),
  solution_2_score: z.number().min(0).max(10),
  solution_1_reasoning: z.string(),
  solution_2_reasoning: z.string(),
})

const judgeNode:GraphNode<typeof State> = async (state: typeof State)=>{
  console.log('invoking judge with state',state)
  const {solution_1 ,solution_2} = state

  const structuredJudge = openROuterModel.withStructuredOutput(judgeSchema, {
    method: "jsonSchema",
  })

  const result = await structuredJudge.invoke([
    new HumanMessage(
      `Judge the following two solutions to the question: ${state.messages[0].text}

First solution: ${solution_1}

-------------------------------------------------------------------

Second solution: ${solution_2}

Provide a score from 0 to 10 for each solution, where 0 means the solution is completely incorrect or irrelevant, and 10 means the solution is perfect and fully addresses the question. Also give proper feedback for each solution.`
    ),
  ])

  console.log("JUDGE RESULT:", result)
  return {
    judge_recommendation: {
      ...result,
      winner: result.solution_1_score >= result.solution_2_score
        ? ("solution_1" as const)
        : ("solution_2" as const),
    },
  }
}
const graph = new StateGraph(State)
      .addNode("solution",solutionNode)
      .addNode("judge" , judgeNode)
      .addEdge(START, "solution")
      .addEdge("solution", "judge")
      .addEdge("judge", END)
      .compile()
// it decides a complete flow of graph data kese kahan jaaega 

export default async function runGraph(userMessage:string)
{
  const result = await graph.invoke({
       messages:[
        new HumanMessage(userMessage)
       ]
  })
  console.log(result.judge_recommendation.solution_1_reasoning)
  console.log(result.judge_recommendation.solution_2_reasoning)
      console.log(result)
      return result
}


//! problems faced

/**
 * app.ts: POST /use-graph mein hardcoded question tha, express.json() nahi tha, aur res.json(result) nahi bhej raha tha — to frontend ko koi response hi nahi mil sakta tha.
models.service.ts:
z-ai/glm-5.3:free free pool pe 429 rate-limit de raha tha.
reasoning: { enabled: false } nahi tha, to free reasoning models saara time/tokens hidden thinking mein laga ke timeout ho jaate the.
maxRetries / timeout na hone pe pehle silent retry se 2–5 minute hang hota tha.
graph.ai.service.ts: Sirf 4 JSON fields lene ke liye createAgent + toolStrategy ka extra tool-calling loop chal raha tha — free models pe ye slow hota hai ya atak jaata hai. Direct withStructuredOutput(..., { method: "jsonSchema" }) se single call mein fast result milta hai.
 */


/**const judgeNode:GraphNode<typeof State> = async (state: typeof State)=>{
  console.log('invoking judge with state',state)
  const {solution_1 ,solution_2} = state

  const judge = createAgent({
    model: openROuterModel,
    tools: [],
    responseFormat: toolStrategy(z.object({
      solution_1_score:z.number().min(0).max(10),
      solution_2_score: z.number().min(0).max(10),
      solution_1_reasoning: z.string(),
      solution_2_reasoning: z.string(),

    }))
  })

// IF AI se response proper structure format main chhaie ho then hum agent create krte

  const judgeResponse = await judge.invoke({
    messages:[
      new HumanMessage(
                      `Judge the following two solutions to the question: ${state.messages[0].text}

                         First solution: ${solution_1}

                         "-------------------------------------------------------------------"

                         Second solution: ${solution_2}

                         Provide a score from 0 to 10 for each solution, 
                         
                         where 0 means the solution is completely incorrect or irrelevant, 
                         
                         and 10 means the solution is perfect and fully addresses the question.Also give a proper feedback 
                        

                         `
  )
  ]
})

//! if you want structured output then you have to create agent 


  const result = judgeResponse.structuredResponse
  console.log("JUDGE RESULT:", result)  
   return {
    judge_recommendation: {
      ...result,
      winner: result.solution_1_score >= result.solution_2_score
        ? ("solution_1" as const)
        : ("solution_2" as const),
    },
  }
} */


