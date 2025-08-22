export interface ProductsRes {
    result: Datum[];
}

export interface Datum {
    id:           number;
    namep:        string;
    namec:         string;
    description:  string;
    category_id:  number;
    price:        string;
    image_url:    string;
    product_id:   number;
    amount:       number;
    last_updated: Date;
}
