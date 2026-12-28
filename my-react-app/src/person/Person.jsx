import { useState } from 'react'; 
import { Address1 } from './Address';

export const Person=()=>{ //named export
        const[id, changeId] = useState(100019)
        const[name, changeName] = useState('surekha parsad')
        const[salary, changeSalary] = useState(30000)
        const changeid=()=>changeId(90001);
        const resetperson = () =>{
            changeId(100019);
            changeName('mamta yadav')
            changeSalary(67000)
        }
        return(
        <div className="container p-5 m-5 w-75">
            <table className="table table-bordered table-stripped bg-success text-light">
                <tr colspan="3">
                    <td>Person Component</td>
                </tr>
                <tr>
                    <td>Id is {id}</td>
                    <td>Name is {name}</td>
                    <td>Salary is {salary}</td>
                </tr>
            </table>
            <div>
                <button onClick={changeid}>changeID</button>
                <button onClick={()=>changeName('sumit')}>changeName</button>
                <button onClick={()=>changeSalary(50000000)}>changeSalary</button>
                <button onClick={()=>{
                    changeid();
                    changeName('amit kumar');
                    changeSalary(45000);
                }}>Change all</button>
                <button className="btn btn-info ms-2" onClick={resetperson}>Reset</button>
            </div>
            <div>
                <Address1 country="China"/>
            </div>
        </div>
    )
}

function Person1(){
    return(
        <div>
            <h3>Person Component</h3>
        </div>
    )
}

export default Person1;
