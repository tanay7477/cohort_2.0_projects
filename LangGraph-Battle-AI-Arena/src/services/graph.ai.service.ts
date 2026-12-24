import { StateSchema, MessagesValue,ReducedValue, StateGraph, START, END } from "@langchain/langgraph";
import type {GraphNode} from "@langchain/langgraph";
import {HumanMessage} from "@langchain/core/messages"
import {z} from 'zod'

import {groqModel , cohereModel} from "./models.service.js"

//graph node ko as a type ,import kiya 

//what is STATE?
//ek node se dusre node pe data bhejna hai to STATE ka use karenge
//state kind of ek obj ki trah hota hai jisme hum data store kar sakte hai aur usse ek node se dusre node pe bhej sakte hai

// langchain main types btane ke liye we use zod

const State = new StateSchema({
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
  judge_recommendation: new ReducedValue(z.object().default({
              solution_1_score: 0,
              solution_2_score: 0,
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

const graph = new StateGraph(State)
      .addNode("solution",solutionNode)
      .addEdge(START, "solution")
      .addEdge("solution", END)
      .compile()

export default async function(userMessage:string)
{
  const result = await graph.invoke({
       messages:[
        new HumanMessage(userMessage)
       ]
  })
      console.log(result)
      return result.messages
}



