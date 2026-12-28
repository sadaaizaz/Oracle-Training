import { useState } from "react"

function AddStudent() {

    const [form, setForm] = useState({
        roll: 0,
        name: '',
        subject: ''
    })

    function handleChange(e) {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        })
    }

    async function add(e) {
        e.preventDefault()

        try {
            const response = await fetch("http://localhost:3000/students", {
                method: 'POST',
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(form)
            })

            if (response.ok) {
                alert("Record added")

                setForm({
                    roll: 0,
                    name: '',
                    subject: ''
                })
            }
        }
        catch (error) {
            console.log("Some error " + error)
        }
    }

    return (
        <div>
            <h2>Add Student</h2>

            <form onSubmit={add}>

                <input
                    type="number"
                    name="roll"
                    placeholder="Enter Roll"
                    value={form.roll}
                    onChange={handleChange}
                />

                <input
                    type="text"
                    name="name"
                    placeholder="Enter Name"
                    value={form.name}
                    onChange={handleChange}
                />

                <input
                    type="text"
                    name="subject"
                    placeholder="Enter Subject"
                    value={form.subject}
                    onChange={handleChange}
                />

                <button type="submit">Add Student</button>

            </form>
        </div>
    )
}

export default AddStudent