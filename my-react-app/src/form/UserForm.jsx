import { useState } from 'react'

export const UserForm = () => {
    const [id, setId] = useState('')
    const [iderr, setErrorId] = useState('')

    const [name, setName] = useState("")
    const [nameerr, setErrorName] = useState('')

    const idChange = (e) => {
        const id1 = e.target.value
        setId(id1)

        if (id1 === '') {
            setErrorId('ID is blank')
        }
        else if (isNaN(id1)) {
            setErrorId('ID is not a number')
        }
        else if (id1 <= 0) {
            setErrorId('ID cannot be zero or negative')
        }
        else if (id1 < 10000 || id1 > 50000) {
            setErrorId('ID must be between 10000 and 50000')
        }
        else {
            setErrorId('')
        }
    }

    const nameChange = (e) => {
        var name1 = e.target.value
        setName(name1)

        if (name1.length == 0) {
            setErrorName("name is blank ")
        }
        else {
            if (name1.length < 10 || name1.length > 20) {
                setErrorName("name must be between 10 and 20 characters")
            }
            else {
                setErrorName("")
            }
        }
    }

    return (
        <div className="container">
            <form className="bg-light border border-success">
                <h1>User Form</h1>

                <div className="row">
                    <label className="col-md-3">
                        enter id
                    </label>

                    <input
                        className="col-md-4"
                        value={id}
                        onChange={idChange}
                    />

                    <span className="col-md-5 text-danger">
                        {iderr}
                    </span>
                </div>

                <div className="row">
                    <label className="col-md-3">
                        enter name (10- 20 chars)
                    </label>

                    <input
                        className="col-md-4"
                        value={name}
                        onChange={nameChange}
                    ></input>

                    <span className="col-md-5 text-danger">
                        {nameerr}
                    </span>
                </div>

                <div className="mt-2">
                    <input
                        type="submit"
                        className="btn btn-primary"
                    ></input>

                    <input
                        type="reset"
                        className="btn btn-primary ms-2"
                    ></input>
                </div>
            </form>
            
            {
                status &&
                <div className="border border-secondary w-25 p-5">
                    <div>id is {id}</div>
                    <div>name is {name}</div>
                </div>
            }
        </div>
    )
}