
function Text({ children, variant = "p", className = "", ...props }) {
    // La etiqueta HTML depende de la variante recibida
    const Tag = variant;

    return (
        <Tag className={className} {...props}>
            {children}
        </Tag>
    );
}

export default Text;
