import { Component } from "react";
class Address extends Component{
    render(){
        return(
            <>
            <h3>Address Component</h3>
            <div style={{"border": "solid 3pt red", "padding": "10pt"}}>
                <p>Address1</p>
                <div>id {myaddress[0].addr_id}</div>
                <div>location {myaddress[0].location}</div>
                <div>city {myaddress[0].city}</div>
                <div>state {myaddress[0].state}</div>
                <div>country {myaddress[0].country}</div>

                <p>Address2</p>
                <div>id {myaddress[1].addr_id}</div>
                <div>location {myaddress[1].location}</div>
                <div>city {myaddress[1].city}</div>
                <div>state {myaddress[1].state}</div>
                <div>country {myaddress[1].country}</div>

                <p>Address3</p>
                <div>id {myaddress[2].addr_id}</div>
                <div>location {myaddress[2].location}</div>
                <div>city {myaddress[2].city}</div>
                <div>state {myaddress[2].state}</div>
                <div>country {myaddress[2].country}</div>

                <p>Address4</p>
                <div>id {myaddress[3].addr_id}</div>
                <div>location {myaddress[3].location}</div>
                <div>city {myaddress[3].city}</div>
                <div>state {myaddress[3].state}</div>                
                <div>country {myaddress[3].country}</div>
            </div>
            </>
        )
    }
}
export default Address;

const myaddress = [{
    "addr_id": 10009,
    "city": "Bangalore",
    "location": "abes college",
    "state": "Karnataka",
    "country": "india"
}
,
{
    "addr_id": 10009,
    "city": "Bangalore",
    "location": "abes college",
    "state": "Karnataka",
    "country": "india"
},
{
    "addr_id": 10009,
    "city": "Bangalore",
    "location": "abes college",
    "state": "Karnataka",
    "country": "india"
},
{
    "addr_id": 10009,
    "city": "Bangalore",
    "location": "abes college",
    "state": "Karnataka",
    "country": "india"
}
]