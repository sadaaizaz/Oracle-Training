import {Component} from "react";
class Employee extends Component{
    constructor(){
        super();
        this.state={
            "id":10001,
            "name":"Raj",
            "salary":25000,
            "dob":"11/12/2000"
        }
    }
    render(){
        return(
            <>
                <h2>Employee Component</h2>
                <div>id is {this.state.id}</div>
                <div>name is {this.state.name}</div>
                <div>salary is {this.state.salary}</div>
                <div>dob is {this.state.dob}</div>
            </>
        )
    }
}
export default Employee;