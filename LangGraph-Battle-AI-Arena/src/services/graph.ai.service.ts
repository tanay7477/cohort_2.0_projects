import { StateSchema, MessagesValue, StateGraph, START, END } from "@langchain/langgraph";

//what is STATE?
//ek node se dusre node pe data bhejna hai to STATE ka use karenge
//state kind of ek obj ki trah hota hai jisme hum data store kar sakte hai aur usse ek node se dusre node pe bhej sakte hai

type JUDGEMENT = {

    winner : "solution_1" | "solution_2" ;
    solution_1_score : number;
    solution_2_score : number;
} 

type AIBATTLEState = {
  messages: typeof MessagesValue; //messages jo ek node se dosre pe bhejna hai
  solution_1: string;
  solution_2: string;
  judgement: JUDGEMENT;
};

const state:AIBATTLEState = {
  messages: MessagesValue,
  solution_1: "",
  solution_2: "",
  judgement: {
    winner: "solution_1",
    solution_1_score: 0,
    solution_2_score: 0,
  }
};

