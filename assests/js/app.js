const cl = console.log;

const postForm = document.getElementById('postForm')
const title = document.getElementById('title')
const body = document.getElementById('body')
const userId = document.getElementById('userId')
const AddButton = document.getElementById('AddButton')
const UpdateButton = document.getElementById('UpdateButton')
const postContainer = document.getElementById('postContainer')
const spinner = document.getElementById('spinner')

let BASE_URL = `https://jsonplaceholder.typicode.com`
let POST_URL = `${BASE_URL}/posts`

function snackbar(msg , icon){
    swal.fire({
        title : msg , 
        icon : icon ,
        timeer : 3000
    })
}

function createPostCard(arr){
    let result = ''

    arr.forEach(ele => {
        result += `
            <div class="col-md-6 my-2" id=${ele.id}>
                <div class="card h-100">
                    <div class="card-header data-toggle="tooltip" data-placement="bottom" title="${ele.title}">
                        <h3>${ele.title}</h3>
                    </div>
                    <div class="card-body">
                        <p>${ele.body}</p>
                    </div>

                    <div class="card-footer d-flex justify-content-between">
                        <button>
                            <i type="button" class="fa-regular fa-pen-to-square text-info" onclick = 'onEdit(this)'></i>
                        </button>

                        <button>
                            <i type="button" class="fa-solid fa-trash text-danger" onclick = 'onRemove(this)'></i>
                        </button>

                    </div>
                </div>
            </div>
            `

    });

    postContainer.innerHTML = result 

    $(function () {
        $('[data-toggle="tooltip"]').tooltip()
    })

}


function makeApiCall(methodName , Api_URL , body = null , successCb , errorCb){

    spinner.classList.remove('d-none')

    body = body ? JSON.stringify(body) : null ;

    let xhr = new XMLHttpRequest()

    xhr.open(methodName , Api_URL)
    xhr.send(body)

    xhr.onload = function(){
        if (xhr.status >= 200 && xhr.status <= 299) {
            let res = JSON.parse(xhr.response)
                if (methodName === 'GET' && Array.isArray(res)) {
                    successCb(res.reverse())

                }else if (methodName === 'GET') {
                    successCb(res)

                } else if (methodName === 'POST') {
                    let obj = {...JSON.parse(body) , id:res.id}
                    successCb(obj)

                } else if (methodName === 'DELETE') {
                    successCb(res)

                } else if (methodName === 'PUT' || methodName === 'PATCH') {
                    successCb(JSON.parse(body))

                } 
                
                spinner.classList.add('d-none')
                
                }else {
                    errorCb(xhr)

                    spinner.classList.add('d-none')
                    
                }
    
        }
}

makeApiCall('GET' , POST_URL , null , createPostCard , snackbar)


function onSubmit(eve){
    eve.preventDefault();

    let new_Obj = {
        title : title.value ,
        body : body.value ,
        userId : userId.value
    }

    // cl(new_Obj)

    makeApiCall('POST' , POST_URL , new_Obj , createSingleCard , snackbar)
}

function createSingleCard(res){
    let col = document.createElement('div')

    col.className = 'col-md-6',
    col.id = res.id ,

    col.innerHTML = `
                <div class="card h-100">
                    <div class="card-header data-toggle="tooltip" data-placement="bottom" title="${res.title}">
                        <h3>${res.title}</h3>
                    </div>
                    <div class="card-body">
                        <p>${res.body}</p>
                    </div>

                    <div class="card-footer d-flex justify-content-between">
                        <button>
                            <i type="button" class="fa-regular fa-pen-to-square text-info" onclick = 'onEdit(this)'></i>
                        </button>

                        <button>
                            <i type="button" class="fa-solid fa-trash text-danger" onclick = 'onRemove(this)'></i>
                        </button>

                    </div>
                </div>
            `

            postContainer.prepend(col)

            postForm.reset()

            snackbar(`The new Post ${res.id} Is Added Successfully...! ` , `success`)
}


function onRemove(ele){
    let REMOVE_Id = ele.closest('.col-md-6').id

    Swal.fire({
  title: "Are you sure?",
  text: "You won't be able to revert this!",
  icon: "warning",
  showCancelButton: true,
  confirmButtonColor: "#3085d6",
  cancelButtonColor: "#d33",
  confirmButtonText: "Yes, delete it!"
}).then((result) => {
  if (result.isConfirmed) {

     localStorage.setItem('REMOVE_Id' , REMOVE_Id)
    let REMOVE_URL = `${BASE_URL}/posts/${REMOVE_Id}`

    makeApiCall('DELETE' , REMOVE_URL , null , removeCallback , snackbar)
  }

});



}

function removeCallback(){
    let REMOVE_Id = localStorage.getItem('REMOVE_Id')

    document.getElementById(REMOVE_Id).remove()

    snackbar(`The Post Will Be ${REMOVE_Id} Remove Successfully...!` , `success`)
}


function onEdit(ele){

    let EDIT_Id = ele.closest('.col-md-6').id
    localStorage.setItem('EDIT_Id' , EDIT_Id)

    let EDIT_URL = `${BASE_URL}/posts/${EDIT_Id}`

    makeApiCall('GET' , EDIT_URL , null , patchDataInForm ,snackbar)
}

function patchDataInForm(ele){
    let EDIT_Id = localStorage.getItem('EDIT_Id')

    title.value = ele.title ,
    body.value = ele.body,
    userId.value = ele.userId

    AddButton.classList.add('d-none')
    UpdateButton.classList.remove('d-none')


    postForm.scrollIntoView({
        behavior: "smooth",
        block: "start"
    })

}



function onUpdate(){
    let UPDATE_Id = localStorage.getItem('EDIT_Id')
    let UPDATE_URL= `${BASE_URL}/posts/${UPDATE_Id}`

    let UPDATED_OBJ={
        title: title.value ,
        body: body.value ,
        userId: userId.value 

    }

 

    makeApiCall('PUT', UPDATE_URL, UPDATED_OBJ, updateInUI, snackbar)
 
}

function updateInUI(ele){

    let UPDATE_Id = localStorage.getItem('EDIT_Id')

    let col = document.getElementById(UPDATE_Id)
    let h3 = col.querySelector('.card-header h3')
         h3.innerHTML = ele.title

    let p = col.querySelector('.card-body p')
        p.innerHTML = ele.body

    postForm.reset()
    AddButton.classList.remove('d-none')
    UpdateButton.classList.add('d-none')

    postForm.reset()

    snackbar(`The Post Add ${UPDATE_Id} Updateed Successfully...!` , `success`)

    col.scrollIntoView({
        behavior: "smooth",
        block: "center"
        
    })

    col.classList.add("border" , "border-danger" , "border-5");

    setTimeout(() => {
        col.classList.remove("border" , "border-danger" , "border-5");
    }, 4000);
 

}







postForm.addEventListener('submit', onSubmit)
UpdateButton.addEventListener('click', onUpdate)

