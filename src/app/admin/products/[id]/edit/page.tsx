import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { ProductForm } from '@/components/admin/ProductForm'

interface Props {
  params: { id: string }
}

export default async function EditProductPage({ params }: Props) {
  const product = await prisma.product.findUnique({
    where: { id: params.id },
    include: {
      category: true,
      images: true,
      variants: true,
      cleaningOpts: true,
      inventory: true,
    },
  })

  if (!product) notFound()

  return <ProductForm initialData={product} isEdit={true} />
}
