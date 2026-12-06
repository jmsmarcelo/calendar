/**
 * Cria elementos a partir de descritores e os guarda no registro `o`.
 * Cada descritor contém a chave do pai, a tag e, opcionalmente,
 * propriedades e o método usado para anexar o elemento.
 */
export async function createElements(m, o, t) {
    for(const e in m) {
        o[e] = document.createElement(m[e][1]);
        if(m[e][2]) {
            for(const a of m[e][2]) {
                if(a.length === 3) o[e][a[0]][a[1]] = a[2];
                else o[e][a[0]] = a[1];
            }
        }
        const act = m[e][3] ? m[e][3] : 'append';
        if(o[m[e][0]]) o[m[e][0]][act](o[e]);
        else if(t && t[m[e][0]]) t[m[e][0]][act](o[e]);
        else if(t) t[act](o[e]);
    }
}