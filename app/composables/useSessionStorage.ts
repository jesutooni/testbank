export const useSessionStorage = () => {
    const set = (key: string, value: string) => {
        if (import.meta.client) {
            sessionStorage.setItem(key, value)
        }
    }

    const get = (key: string) => {
        if (import.meta.client) {
            return sessionStorage.getItem(key)
        }
    }

    const remove = (key: string) => {
        if (import.meta.client) {
            sessionStorage.removeItem(key)
        }
    }

    const clear = () => {
        if (import.meta.client) {
            sessionStorage.clear()
        }
    }

    return {
        set,
        get,
        remove,
        clear
    }
}