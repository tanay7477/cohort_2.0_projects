import { StateSchema, MessagesValue,ReducedValue, StateGraph, START, END } from "@langchain/langgraph";
import type {GraphNode} from "@langchain/langgraph";
//graph node ko as a type ,import kiya 

//what is STATE?
//ek node se dusre node pe data bhejna hai to STATE ka use karenge
//state kind of ek obj ki trah hota hai jisme hum data store kar sakte hai aur usse ek node se dusre node pe bhej sakte hai

const State = new StateSchema({
  messages: MessagesValue,
})

// <> means yeh return krta h
const solutionNode:GraphNode<typeof State> = (state:typeof State) => 
  {   
    //start node pe jo userinput deta wo start node se solution node pe ata hai input wo print
      console.log(state.messages)
      return{
        messages : state.messages[0]
      }
}

const graph = new StateGraph(State)
      .addNode("solution",solutionNode)
      .addEdge(START, "solution")
      .compile()

export default async function(userMessage:string)
{
  const result = await graph.invoke({
       messages:[
        new HumanMessage(userMessage)
       ]
  })
      return result.messages
}



