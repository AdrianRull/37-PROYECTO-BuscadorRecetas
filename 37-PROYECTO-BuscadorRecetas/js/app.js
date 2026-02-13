function iniciarApp() {
    const resultado = document.querySelector('#resultado'); // hay un div de resultado vacio ahi inyecto todos los resultados del scripting que hice

    const selectCategorias = document.querySelector('#categorias'); // busca en ambas paginas html

    if (selectCategorias) {
        selectCategorias.addEventListener('change', seleccionarCategorias)
        obtenerCategorias();
    }
    const favoritosDiv = document.querySelector('.favoritos');
    if (favoritosDiv) {
        limpiarHtml(resultado);
        obtenerFavoritos();
    }


    const modal = new bootstrap.Modal('#modal', {}); // Crea la instancia de la ventana (el modal) de Bootstrap para poder abrirlo/cerrarlo con JS




    function obtenerCategorias() {
        const url = 'https://www.themealdb.com/api/json/v1/1/categories.php';
        fetch(url) // toc toc llamas a la puerta de una url pides los datos json(datos ordenados, sirve para enviar datos entre un servidor y tu código.)
            .then(respuesta => respuesta.json()) // erespuesta.json() convierte la respuesta a un objeto JS.

            .then(resultado => mostrarCategorias(resultado.categories)) // categories sale del JSON que devuelve la API, tiene dentro todas las subcategorias es como una lista

        // resultado.categories es el array de categorías.
    }

    function mostrarCategorias(categorias = []) { //categorias el array completo con todas las categorías.
        categorias.forEach(categoria => { // categoria cada elemento individual dentro del array.
            const {
                strCategory
            } = categoria;
            const option = document.createElement('OPTION'); // Crea un < option > nuevo(para un < select > ).
            option.value = strCategory;
            option.textContent = strCategory;
            selectCategorias.appendChild(option);
        })
    }

    function seleccionarCategorias(e) {
        const categoria = e.target.value;
        const url = `https://www.themealdb.com/api/json/v1/1/filter.php?c=${categoria}`;

        fetch(url)
            .then(respuesta => respuesta.json()) // este va a contener la respuesta y lo queremos en json
            .then(resultado => mostrarRecetas(resultado.meals))

    }

    function mostrarRecetas(recetas = []) {
        limpiarHtml(resultado);

        const heading = document.createElement('H2');
        heading.classList.add('text-center', 'text-black', 'my-5');
        heading.textContent = recetas.length ? 'Resultados' : 'No hay Resultados';
        resultado.appendChild(heading);

        // Iterar en los resultados
        recetas.forEach(receta => {
            const {
                idMeal,
                strMeal,
                strMealThumb
            } = receta;

            const recetaContenedor = document.createElement('DIV'); // div externo (columna)
            recetaContenedor.classList.add('col-md-4');

            const recetaCard = document.createElement('DIV'); // div tarjeta
            recetaCard.classList.add('card', 'mb-4');

            const recetaImagen = document.createElement('IMG');
            recetaImagen.classList.add('card-img-top');
            recetaImagen.alt = `Imagen de la receta ${strMeal ?? receta.titulo}`;
            recetaImagen.src = strMealThumb ?? receta.img;

            const recetaCardBody = document.createElement('DIV'); //div cuerpo
            recetaCardBody.classList.add('card-body'); // Bootstrap aplica sus estilos predefinidos para el cuerpo de una tarjeta:padding interno tipografía básica espaciados

            const recetaHeading = document.createElement('H3');
            recetaHeading.classList.add('card-title', 'mb-3');
            recetaHeading.textContent = strMeal ?? receta.titulo;

            const recetaButton = document.createElement('BUTTON');
            recetaButton.classList.add('btn', 'btn-danger', 'w-100');
            recetaButton.textContent = 'Ver Receta';
            // recetaButton.dataset.bsTarget = "#modal"; // dataset conecta bs de boostrap esto crea un cuadro
            // recetaButton.dataset.bsToggle = "modal"; //bsToggle llama las funciones de boostrap

            // usamos onclick porque aun no existe, un eventListener no te serviria
            recetaButton.onclick = function () { // si la pones sin function se ejecuta directamente y puede dar error, si lo dejo como como callback va a esperar a que ocurra este evento de onclick
                seleccionarReceta(idMeal ?? receta.id)
            }

            // Inyectar en pantalla en el html
            recetaCardBody.appendChild(recetaHeading);
            recetaCardBody.appendChild(recetaButton);
            // recetaHeading(h3) y recetaButton(boton) se meten dentro de recetaCardBody(div)

            recetaCard.appendChild(recetaImagen);
            recetaCard.appendChild(recetaCardBody);
            // recetaImagen(img) y recetaCardBody('DIV') se meten dentro de recetaCard

            recetaContenedor.appendChild(recetaCard); // recetaCard se mete dentro de recetaContenedor

            // selecciono el id de resultado y ahi coloco el recetaContenedor
            resultado.appendChild(recetaContenedor); //recetaContenedor se mete dentro de resultado
        })
    }

    function seleccionarReceta(id) {
        const url = `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`;
        fetch(url)
            .then(respuesta => respuesta.json())
            .then(resultado => mostrarRecetaModal(resultado.meals[0])) // pon lo que hay dentro de la lista meals
    }

    function mostrarRecetaModal(receta) {
        const {
            idMeal,
            strInstructions,
            strMeal,
            strMealThumb
        } = receta;

        // Añadir contenido al modal
        const modalTitle = document.querySelector('.modal .modal-title');
        const modalBody = document.querySelector('.modal .modal-body');

        modalTitle.textContent = strMeal;
        // innerHTML es seguro si sabes de donde vienen los datos, api datos sanitizados ok, si el user va a meter datos un un form ahi seria inseguro
        modalBody.innerHTML = `
        <img class="img-fluid" src="${strMealThumb}" alt="receta ${strMeal}" />
        <h3 class="my-3">Instrucciones</h3><h1><b>ok?</b></h1>
        <p>${strInstructions}</p>
        <h3 class="my-3">Ingredientes y Cantidades</h3>
        `;

        const listGroup = document.createElement('UL');
        listGroup.classList.add('list-group'); // el unorderer list va a tener listgroup y cada li va a tener list group item
        // Mostrar cantidades e ingredientes
        for (let i = 1; i <= 20; i++) {
            if (receta[`strIngredient${i}`]) {
                const ingrediente = receta[`strIngredient${i}`];
                const cantidad = receta[`strMeasure${i}`];
                const ingredienteLi = document.createElement('LI');
                ingredienteLi.classList.add('list-group-item'); // clase de bootstrap
                ingredienteLi.textContent = `${ingrediente} - ${cantidad}`

                listGroup.appendChild(ingredienteLi) // le metes infredienteLi
            }
        }
        modalBody.appendChild(listGroup);

        const modalFooter = document.querySelector('.modal-footer');
        limpiarHtml(modalFooter);
        // Botones de cerrar y fav
        const btnFavorito = document.createElement('BUTTON');
        btnFavorito.classList.add('btn', 'btn-danger', 'col');
        btnFavorito.textContent = existeStorage(idMeal) ? 'Eliminar Favorito' : 'Guardar Favorito' //si ya está en localstorage le pones el texto eliminar favorito

        // localstorage
        btnFavorito.onclick = function () {

            if (existeStorage(idMeal)) {
                eliminarFavorito(idMeal) //nuestra funcion requiere el id de lo que deseamos eliminar
                btnFavorito.textContent = 'Guardar Favorito';
                mostrarToast('Eliminado Correctamente');
                // Actualizar lista en la página de favoritos sin refrescar
                if (favoritosDiv) {
                    limpiarHtml(resultado);
                    obtenerFavoritos();
                }
                // ✅ Cerrar modal
                modal.hide();
                return
            }

            agregarFavorito({
                id: idMeal,
                titulo: strMeal,
                img: strMealThumb
            })
            btnFavorito.textContent = 'Eliminar Favorito';
            mostrarToast('Agregado Correctamente');
        }


        const btnCerrarModal = document.createElement('BUTTON');
        btnCerrarModal.classList.add('btn', 'btn-secondary', 'col');
        btnCerrarModal.textContent = 'Cerrar';
        btnCerrarModal.onclick = function () {
            modal.hide();
        }

        modalFooter.appendChild(btnFavorito); // .appendChild te va a generar mas rapido que innerHTML el codigo
        modalFooter.appendChild(btnCerrarModal); //.appendChild no se te olvide "limpiarlo"

        //muestra el modal
        modal.show();
    }

    function agregarFavorito(receta) {
        // Leer "favoritos" de localStorage (viene como string)
        // JSON.parse lo convierte en un array usable en JS
        const favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? [];

        // Convertir el array actualizado a string con JSON.stringify
        // y guardarlo de nuevo en localStorage
        localStorage.setItem(
            'favoritos',
            JSON.stringify([...favoritos, receta])
        );
    }

    function eliminarFavorito(id) {
        const favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? [];
        const nuevosFavoritos = favoritos.filter(favorito => favorito.id !== id);
        localStorage.setItem('favoritos', JSON.stringify(nuevosFavoritos));

    }

    function existeStorage(id) {
        // const favoritos es un array
        const favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? [];
        return favoritos.some(favorito => favorito.id === id); //  favorito es cada objeto del arreglo, uno por uno: id: idMeal
        // .some va a iterar sobre todos los elementos de un array y va a retornar si al menos 1 cumple con la condición
        // Devuelve true si en el arreglo favoritos existe al menos un elemento cuyo id sea igual al id que estoy buscando; si no existe, devuelve false.
    }

    function mostrarToast(mensaje) {
        const toastDiv = document.querySelector('#toast');
        const toastBody = document.querySelector('.toast-body');
        const toast = new bootstrap.Toast(toastDiv);

        toastBody.textContent = mensaje;
        toast.show()
    }

    function obtenerFavoritos() {
        const favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? [];
        if (favoritos.length) {
            mostrarRecetas(favoritos);
            return
        }
        // esto es cuando no hay nada en favoritos
        const noFavoritos = document.createElement('P');
        noFavoritos.textContent = 'No hay favoritos aún'
        noFavoritos.classList.add('fs-4', 'text-center', 'font-bold', 'mt-5');
        favoritosDiv.appendChild(noFavoritos);
    }


    function limpiarHtml(selector) { // selector es el valor que tú pasas cuando llamas limpiarHtml(...).
        while (selector.firstChild) {
            selector.removeChild(selector.firstChild);
        }
    }

}

document.addEventListener('DOMContentLoaded', iniciarApp);


// Un endpoint Un endpoint es simplemente una dirección (URL) de un servidor a la que haces una petición para obtener o enviar datos.
// Ejemplos: https://api.ejemplo.com/recetas

// {"nombre":"Taco","precio":5}
// Eso es un texto, no un objeto usable todavía.

// respuesta.json() lo convierte en un objeto usable en JavaScript.

// resultado.nombre   // "Taco"
// resultado.precio   // 5